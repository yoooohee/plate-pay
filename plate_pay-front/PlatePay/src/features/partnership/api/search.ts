import { axiosInstance } from '../../../shared/api/axiosInstance';
import { useAuthStore } from '../../../shared/state/authStore';

export const searchShops = async (
  lat: number,
  lon: number,
  type?: string | null,
  keyword?: string | null,
  size?:number,
  page?:number,
) => {
  const params: Record<string, any> = { lat, lon, size, page };
  if (type != null && type !== '') params.type = type;
  if (keyword != null && keyword !== '') params.keyword = keyword;

  // ✅ Bearer 토큰 직접 주입
  const { accessToken } = useAuthStore.getState();
  console.log('액세스 토큰:', accessToken);
  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

  const res = await axiosInstance.get('/stores/search', { params, headers });
  console.log('검색 결과:', res);
  return res.data;
};
