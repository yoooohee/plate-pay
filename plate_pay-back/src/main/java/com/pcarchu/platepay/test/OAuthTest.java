package com.pcarchu.platepay.test;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RequiredArgsConstructor
@Controller
@RequestMapping(value = "/test")
public class OAuthTest {

    @GetMapping("/kakao")
    public String kakao() {
        return "/kakao/main";
    }

    @GetMapping("/success")
    public String success() {
        return "/kakao/success";
    }

    @GetMapping("/ocr")
    public String ocr() { return "/kakao/ocr"; }
}
