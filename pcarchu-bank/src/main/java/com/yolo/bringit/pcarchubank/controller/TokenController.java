package com.yolo.bringit.pcarchubank.controller;

import com.yolo.bringit.pcarchubank.common.dto.ResponseDto;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/v1/tokens")
public class TokenController {

    private final ResponseDto responseDto;

    @PostMapping(value = "/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        try {
            String header = request.getHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("토큰이 유효하지 않습니다.");
            }

            String accessToken = header.replace("Bearer ", "").trim();

            if (accessToken != null && !accessToken.isEmpty()) {
                return responseDto.success("logout success ");
            }

            return responseDto.fail("logout failed", HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            log.error("로그아웃 중 예외 발생", e);
            return responseDto.fail("로그아웃 실패", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
