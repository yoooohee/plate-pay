package com.pcarchu.platepay.fcm.controller;

import com.pcarchu.platepay.common.dto.ResponseDto;
import com.pcarchu.platepay.fcm.dto.FcmRequestDto;
import com.pcarchu.platepay.fcm.service.FcmService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/v1/fcms")
public class FcmController {

    private final FcmService fcmService;
    private final ResponseDto responseDto;

    @PostMapping("/send")
    public ResponseEntity<?> sendNotification(@RequestBody FcmRequestDto.SendNoti sendNoti) {
        fcmService.sendMessage(sendNoti);
        return ResponseEntity.ok(responseDto.success("알림이 성공적으로 전송되었습니다."));
    }
}
