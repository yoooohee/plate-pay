package com.pcarchu.platepay.car.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

public class CarResponseDto {

	@Builder
	@Getter
	@AllArgsConstructor
	public static class CarInfo {
		private Long carUid;
		private String nickName;
		private String plateNum;
		private String carModel;
	}

	@Builder
	@Getter
	@AllArgsConstructor
	public static class FirstPhaseInfo {
		private String code;
		private Integer jobIndex;
		private Integer threadIndex;
		private String jti;
		private Long twoWayTimestamp;
	}
}
