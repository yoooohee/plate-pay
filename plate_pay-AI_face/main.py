from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from deepface import DeepFace
import numpy as np
from PIL import Image
import io
import base64
import os
import tempfile
from typing import Dict, List, Optional, Tuple
from pydantic import BaseModel
import asyncio

app = FastAPI(title="Face Recognition API", version="1.0.0")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic 모델들
class FaceRegisterResponse(BaseModel):
    success: bool
    message: str
    user_id: Optional[str] = None

class FaceVerifyResponse(BaseModel):
    success: bool
    message: str
    confidence: Optional[float] = None
    user_id: Optional[str] = None

class UserListResponse(BaseModel):
    users: List[str]

# 인메모리 얼굴 데이터베이스 클래스 (DeepFace용)
class InMemoryFaceDB:
    def __init__(self):
        self._faces: Dict[str, str] = {}  # user_id -> base64_encoded_face_embedding
        self._lock = asyncio.Lock()
    
    async def save_face_embedding(self, user_id: str, face_embedding: np.ndarray) -> bool:
        """얼굴 임베딩을 저장"""
        async with self._lock:
            try:
                # NumPy 배열을 base64로 인코딩하여 저장
                encoded_face = base64.b64encode(face_embedding.tobytes()).decode('utf-8')
                self._faces[user_id] = encoded_face
                return True
            except Exception:
                return False
    
    async def get_face_embedding(self, user_id: str) -> Optional[np.ndarray]:
        """얼굴 임베딩을 조회"""
        async with self._lock:
            try:
                if user_id not in self._faces:
                    return None
                
                # base64에서 NumPy 배열로 디코딩
                encoded_face = self._faces[user_id]
                face_bytes = base64.b64decode(encoded_face.encode('utf-8'))
                face_embedding = np.frombuffer(face_bytes, dtype=np.float64)
                return face_embedding
            except Exception:
                return None
    
    async def user_exists(self, user_id: str) -> bool:
        """사용자 존재 여부 확인"""
        async with self._lock:
            return user_id in self._faces
    
    async def get_all_users(self) -> List[str]:
        """모든 사용자 ID 반환"""
        async with self._lock:
            return list(self._faces.keys())
    
    async def delete_user(self, user_id: str) -> bool:
        """사용자 삭제"""
        async with self._lock:
            if user_id in self._faces:
                del self._faces[user_id]
                return True
            return False

# 전역 데이터베이스 인스턴스
face_db = InMemoryFaceDB()

def extract_face_embedding(image_array: np.ndarray) -> Optional[np.ndarray]:
    """DeepFace를 사용하여 이미지에서 얼굴 임베딩 추출"""
    try:
        print(f"🔍 얼굴 임베딩 추출 시작 - 이미지 크기: {image_array.shape}")
        
        # 임시 파일로 이미지 저장 (DeepFace가 파일 경로를 요구함)
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as temp_file:
            # numpy array를 PIL Image로 변환 후 저장
            if len(image_array.shape) == 3:
                image = Image.fromarray(image_array)
            else:
                image = Image.fromarray(image_array, mode='L')
            
            image.save(temp_file.name, 'JPEG')
            temp_path = temp_file.name
            print(f"📁 임시 이미지 파일 저장됨: {temp_path}")
        
        try:
            # DeepFace로 얼굴 임베딩 추출 (VGG-Face 모델 사용)
            print("🤖 DeepFace VGG-Face 모델로 얼굴 분석 중...")
            embedding_result = DeepFace.represent(img_path=temp_path, model_name='VGG-Face', enforce_detection=True)
            print(f"✅ 얼굴 임베딩 추출 성공!")
            
            # 결과가 리스트 형태일 수 있음
            if isinstance(embedding_result, list) and len(embedding_result) > 0:
                embedding = np.array(embedding_result[0]['embedding'])
                print(f"📊 임베딩 벡터 크기: {embedding.shape}, 범위: [{embedding.min():.4f}, {embedding.max():.4f}]")
            else:
                embedding = np.array(embedding_result['embedding'])
                print(f"📊 임베딩 벡터 크기: {embedding.shape}, 범위: [{embedding.min():.4f}, {embedding.max():.4f}]")
            
            return embedding
            
        finally:
            # 임시 파일 삭제
            if os.path.exists(temp_path):
                os.unlink(temp_path)
                print(f"🗑️ 임시 파일 삭제됨: {temp_path}")
    
    except ValueError as e:
        if "Face could not be detected" in str(e):
            print(f"❌ 얼굴 감지 실패: 이미지에서 얼굴을 찾을 수 없습니다.")
            print(f"💡 해결 방법: 더 명확한 얼굴 사진을 사용하세요 (정면, 밝은 조명)")
        else:
            print(f"❌ 얼굴 분석 오류: {str(e)}")
        return None
    except Exception as e:
        print(f"❌ 예상치 못한 오류: {str(e)}")
        print(f"🔧 오류 타입: {type(e).__name__}")
        return None

def compare_faces_deepface(known_embedding: np.ndarray, test_embedding: np.ndarray, threshold: float = 0.6) -> Tuple[bool, float]:
    """두 얼굴 임베딩 비교 (코사인 유사도 사용)"""
    try:
        # 코사인 유사도 계산
        dot_product = np.dot(known_embedding, test_embedding)
        norm_a = np.linalg.norm(known_embedding)
        norm_b = np.linalg.norm(test_embedding)
        
        if norm_a == 0 or norm_b == 0:
            return False, 0.0
        
        cosine_similarity = dot_product / (norm_a * norm_b)
        
        # 신뢰도 계산 (0-100%)
        confidence = max(0, cosine_similarity * 100)
        
        # 매치 여부 판단 (threshold보다 높으면 같은 사람)
        is_match = cosine_similarity >= threshold
        
        return is_match, confidence
    
    except Exception as e:
        print(f"Error comparing faces: {str(e)}")
        return False, 0.0

async def process_uploaded_image(file: UploadFile) -> np.ndarray:
    """업로드된 이미지 파일 처리"""
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="업로드된 파일이 이미지가 아닙니다.")
    
    try:
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))
        
        # RGB로 변환
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        return np.array(image)
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"이미지 처리 중 오류 발생: {str(e)}")

@app.get("/")
async def root():
    return {"message": "Face Recognition API"}

@app.post("/api/v1/face/register", response_model=FaceRegisterResponse)
async def register_face(user_id: str = Form(...), file: UploadFile = File(...)):
    """얼굴 등록 엔드포인트"""
    
    print(f"\n🆕 새로운 얼굴 등록 요청 - 사용자 ID: '{user_id}'")
    
    if not user_id.strip():
        print(f"❌ 사용자 ID가 비어있음")
        raise HTTPException(status_code=400, detail="사용자 ID가 필요합니다.")
    
    try:
        print(f"📸 업로드된 파일: {file.filename}, 타입: {file.content_type}")
        
        # 이미지 처리
        image_array = await process_uploaded_image(file)
        print(f"🖼️ 이미지 처리 완료 - 크기: {image_array.shape}")
        
        # 얼굴 임베딩 추출
        face_embedding = extract_face_embedding(image_array)
        
        if face_embedding is None:
            print(f"❌ '{user_id}' 얼굴 임베딩 추출 실패")
            return FaceRegisterResponse(
                success=False,
                message="이미지에서 얼굴을 찾을 수 없습니다. 명확한 얼굴 사진을 사용해주세요."
            )
        
        # 데이터베이스에 저장
        success = await face_db.save_face_embedding(user_id, face_embedding)
        
        if not success:
            print(f"❌ '{user_id}' 데이터베이스 저장 실패")
            raise HTTPException(status_code=500, detail="얼굴 데이터 저장 중 오류 발생")
        
        # 현재 등록된 사용자 수 확인
        current_users = await face_db.get_all_users()
        print(f"✅ '{user_id}' 얼굴 등록 성공! (총 등록된 사용자: {len(current_users)}명)")
        print(f"📋 등록된 사용자 목록: {current_users}")
        
        return FaceRegisterResponse(
            success=True,
            message="얼굴이 성공적으로 등록되었습니다.",
            user_id=user_id
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ '{user_id}' 등록 중 예상치 못한 오류: {str(e)}")
        raise HTTPException(status_code=500, detail=f"얼굴 등록 중 오류 발생: {str(e)}")

@app.post("/api/v1/face/verify", response_model=FaceVerifyResponse)
async def verify_face(user_id: str = Form(...), file: UploadFile = File(...)):
    """얼굴 검증 엔드포인트"""
    
    print(f"\n🔍 얼굴 검증 요청 - 사용자 ID: '{user_id}'")
    
    if not user_id.strip():
        print(f"❌ 사용자 ID가 비어있음")
        raise HTTPException(status_code=400, detail="사용자 ID가 필요합니다.")
    
    try:
        # 사용자 존재 확인
        if not await face_db.user_exists(user_id):
            print(f"❌ '{user_id}' 사용자가 등록되어 있지 않음")
            current_users = await face_db.get_all_users()
            print(f"📋 현재 등록된 사용자: {current_users}")
            return FaceVerifyResponse(
                success=False,
                message="등록된 사용자를 찾을 수 없습니다.",
                user_id=user_id
            )
        
        print(f"✅ '{user_id}' 사용자 확인됨")
        print(f"📸 검증용 파일: {file.filename}, 타입: {file.content_type}")
        
        # 이미지 처리
        image_array = await process_uploaded_image(file)
        print(f"🖼️ 검증용 이미지 처리 완료 - 크기: {image_array.shape}")
        
        # 새 얼굴 임베딩 추출
        new_face_embedding = extract_face_embedding(image_array)
        
        if new_face_embedding is None:
            print(f"❌ '{user_id}' 검증용 얼굴 임베딩 추출 실패")
            return FaceVerifyResponse(
                success=False,
                message="이미지에서 얼굴을 찾을 수 없습니다. 명확한 얼굴 사진을 사용해주세요.",
                user_id=user_id
            )
        
        # 저장된 얼굴 임베딩 조회
        stored_face_embedding = await face_db.get_face_embedding(user_id)
        
        if stored_face_embedding is None:
            print(f"❌ '{user_id}' 저장된 얼굴 데이터 조회 실패")
            raise HTTPException(status_code=500, detail="저장된 얼굴 데이터를 불러올 수 없습니다.")
        
        print(f"📊 저장된 임베딩 크기: {stored_face_embedding.shape}")
        print(f"📊 새로운 임베딩 크기: {new_face_embedding.shape}")
        
        # 얼굴 비교
        print(f"🔄 '{user_id}' 얼굴 유사도 비교 중...")
        is_match, confidence = compare_faces_deepface(stored_face_embedding, new_face_embedding)
        
        print(f"📈 유사도 점수: {confidence:.2f}%")
        print(f"🎯 임계값: 60.0%")
        
        if is_match:
            print(f"✅ '{user_id}' 얼굴 인증 성공! (신뢰도: {confidence:.2f}%)")
            return FaceVerifyResponse(
                success=True,
                message="얼굴 인증에 성공했습니다.",
                confidence=round(confidence, 2),
                user_id=user_id
            )
        else:
            print(f"❌ '{user_id}' 얼굴 인증 실패 (신뢰도: {confidence:.2f}% < 60.0%)")
            return FaceVerifyResponse(
                success=False,
                message="얼굴 인증에 실패했습니다.",
                confidence=round(confidence, 2),
                user_id=user_id
            )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ '{user_id}' 검증 중 예상치 못한 오류: {str(e)}")
        raise HTTPException(status_code=500, detail=f"얼굴 검증 중 오류 발생: {str(e)}")

@app.get("/api/v1/face/users", response_model=UserListResponse)
async def get_users():
    """등록된 사용자 목록 조회"""
    try:
        users = await face_db.get_all_users()
        return UserListResponse(users=users)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"사용자 목록 조회 중 오류 발생: {str(e)}")

@app.delete("/api/v1/face/users/{user_id}")
async def delete_user(user_id: str):
    """사용자 삭제"""
    try:
        success = await face_db.delete_user(user_id)
        
        if success:
            return {"success": True, "message": f"사용자 '{user_id}'가 삭제되었습니다."}
        else:
            return {"success": False, "message": "사용자를 찾을 수 없습니다."}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"사용자 삭제 중 오류 발생: {str(e)}")

@app.get("/health")
async def health_check():
    """헬스체크 엔드포인트"""
    return {"status": "healthy", "service": "face-recognition"}

@app.get("/debug/memory-data")
async def debug_memory_data():
    """디버그: 메모리에 저장된 얼굴 데이터 구조 확인"""
    try:
        users = await face_db.get_all_users()
        debug_info = {
            "total_users": len(users),
            "users": users,
            "data_structure": {}
        }
        
        for user_id in users:
            # Base64 인코딩된 데이터 정보
            encoded_data = face_db._faces.get(user_id, "")
            
            # 실제 NumPy 배열로 복원해서 정보 확인
            face_embedding = await face_db.get_face_embedding(user_id)
            
            debug_info["data_structure"][user_id] = {
                "base64_length": len(encoded_data),
                "base64_preview": encoded_data[:100] + "..." if len(encoded_data) > 100 else encoded_data,
                "numpy_shape": list(face_embedding.shape) if face_embedding is not None else None,
                "numpy_dtype": str(face_embedding.dtype) if face_embedding is not None else None,
                "numpy_range": {
                    "min": float(face_embedding.min()) if face_embedding is not None else None,
                    "max": float(face_embedding.max()) if face_embedding is not None else None,
                    "mean": float(face_embedding.mean()) if face_embedding is not None else None
                }
            }
        
        print(f"\n📊 메모리 데이터 구조 디버그:")
        print(f"총 사용자 수: {len(users)}")
        for user_id, info in debug_info["data_structure"].items():
            print(f"사용자 '{user_id}':")
            print(f"  - Base64 길이: {info['base64_length']} 문자")
            print(f"  - NumPy 배열 크기: {info['numpy_shape']}")
            print(f"  - 데이터 타입: {info['numpy_dtype']}")
            print(f"  - 값 범위: {info['numpy_range']['min']:.4f} ~ {info['numpy_range']['max']:.4f}")
        
        return debug_info
        
    except Exception as e:
        print(f"❌ 디버그 중 오류: {str(e)}")
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8100)