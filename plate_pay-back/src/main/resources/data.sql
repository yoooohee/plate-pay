-- ===== 초기화 (FK 고려해 자식 테이블부터) =====
DELETE FROM car;
DELETE FROM member_roles;
DELETE FROM member;

-- ===== MEMBER =====
INSERT INTO member (member_uid, mod_dt, reg_dt, name, email, phone_num, login_type, is_active, pay_pwd)
VALUES
    (1, '2025-09-05 10:00:00', '2025-09-05 10:00:00', '홍길동', 'gil@platepay.com',  '010-1111-2222', 'KAKAO', TRUE, '{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab'),
    (2, '2025-09-05 10:05:00', '2025-09-05 10:05:00', '김철수', 'chul@platepay.com', '010-2222-3333', 'GOOGLE', TRUE, '{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab'),
    (3, '2025-09-05 10:10:00', '2025-09-05 10:10:00', '이영희', 'lee@platepay.com',  '010-3333-4444', 'LOCAL',  FALSE,'{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab');

-- ===== MEMBER_ROLES (ElementCollection) =====
-- 위에서 @CollectionTable(name="member_roles", joinColumns=@JoinColumn(name="member_id"))
-- 로 명시했다고 가정 (컬럼: member_id, role)
-- ===== CAR =====
-- Car 엔티티에서 @JoinColumn(name="member_id") 이므로 car.member_id -> member.member_uid FK
INSERT INTO car (mod_dt, reg_dt, car_model, nickname, plate_num, member_id) VALUES
                                                                                ('2025-09-05 10:20:00', '2025-09-05 10:20:00', 'Avante',   '출퇴근용', '12가3456', 1),
                                                                                ('2025-09-05 10:22:00', '2025-09-05 10:22:00', 'Sorento',  '주말용',   '34나7890', 1),
                                                                                ('2025-09-05 10:25:00', '2025-09-05 10:25:00', 'Model 3',  '메인',     '56다1234', 2),
                                                                                ('2025-09-05 10:27:00', '2025-09-05 10:27:00', 'Sonata',   '회사차',   '78라5678', 2),
                                                                                ('2025-09-05 10:30:00', '2025-09-05 10:30:00', 'Carnival', '패밀리',   '90마1111', 3),
                                                                                ('2025-09-05 10:33:00', '2025-09-05 10:33:00', 'GV70',     '장거리',   '12바2222', 3);

-- 참고:
-- 1) (member_id, nickname) 유니크, plate_num 유니크 제약을 둘 계획이면 중복 없이 넣었음.
-- 2) pay_pwd는 테스트라 {bcrypt} 더미값을 넣었지만, 실서비스에선 반드시 해시 사용(평문 금지).
-- 3) H2/MySQL/PostgreSQL 모두 TRUE/FALSE 리터럴을 인식합니다(필요하면 1/0으로 변경 가능).
