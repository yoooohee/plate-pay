package com.pcarchu.platepay.store.controller;

import com.pcarchu.platepay.common.dto.ResponseDto;
import com.pcarchu.platepay.store.domain.enums.StoreType;
import com.pcarchu.platepay.store.dto.StoreResponseDto;
import com.pcarchu.platepay.store.service.StoreService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/stores")
public class StoreController {

	private final StoreService storeService;
	private final ResponseDto responseDto;

	@Operation(summary = "매장 상세 조회", description = "storeId(UID)로 단일 매장을 조회합니다.")
	@GetMapping("/{storeId}")
	public ResponseEntity<?> getStoreById(@PathVariable("storeId") Long storeUid) {
		try {
			StoreResponseDto.StoreInfo store = storeService.getById(storeUid);
			return responseDto.success(store);
		} catch (IllegalArgumentException e) {
			return responseDto.fail(e.getMessage(), HttpStatus.NOT_FOUND);
		} catch (Exception e) {
			log.error("매장 상세 조회 중 오류", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}

	@Operation(summary = "매장 검색", description = "매장들을 검색합니다.")
	@GetMapping("/search")
	public ResponseEntity<?> search(
		@RequestParam double lat,
		@RequestParam double lon,
		@RequestParam(required = false) StoreType type,
		@RequestParam(required = false) String keyword,
		Pageable pageable
	) {
		try {
			Page<StoreResponseDto.SearchHit> page =
				storeService.search(lat, lon, type, keyword, pageable);
			return responseDto.success(page);
		} catch (Exception e) {
			log.error("근접 매장 검색 오류", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}
}
