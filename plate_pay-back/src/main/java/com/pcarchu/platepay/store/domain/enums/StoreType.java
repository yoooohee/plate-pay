package com.pcarchu.platepay.store.domain.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum StoreType {

	CAFE("카페"),
	RESTAURANT("식당"),
	MART("마트"),
	CONVENIENCE_STORE("편의점"),
	BAKERY("베이커리"),
	FASTFOOD("패스트푸드"),
	PARKING("주차장"),
	MOVIE_THEATER("영화관"),
	HOSPITAL("병원"),
	BEAUTY("미용/피부관리"),
	SHOPPING_MALL("쇼핑몰"),
	OTHER("기타");

	private final String description;
}
