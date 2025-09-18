package com.pcarchu.kiosk.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponents;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class PlatePayUtil {

    @Value("${platepay.api.url}")
    private String platePayUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public String getParkingInfo(Long parkingLotId, String plateNum) {
        try {
            log.info("[getParkingInfo] 호출 시작 - parkingLotId: {}, plateNum: {}", parkingLotId, plateNum);

            UriComponents uri = UriComponentsBuilder
                    .fromHttpUrl(platePayUrl + "/api/v1/parking/{parkingLotId}/{plateNum}")
                    .buildAndExpand(parkingLotId, plateNum)
                    .encode();

            ResponseEntity<String> response = restTemplate.getForEntity(uri.toUri(), String.class);

            log.info("[getParkingInfo] 응답 상태코드 = {}", response.getStatusCode());

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("[getParkingInfo] 성공 - 응답 바디 길이 = {}", response.getBody() != null ? response.getBody().length() : 0);
                return response.getBody();
            } else {
                log.error("getParkingInfo failed: status {}", response.getStatusCode());
                return null;
            }
        } catch (Exception e) {
            log.error("getParkingInfo error: {}", e.getMessage());
            return null;
        }
    }

    public boolean validatePayPassword(String plateNum, Long storeId, String password) {
        try {
            UriComponents uri = UriComponentsBuilder
                    .fromHttpUrl(platePayUrl + "/api/v1/members/password-validation")
                    .build()
                    .encode();

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("plateNum", plateNum);
            requestBody.put("storeId", storeId);
            requestBody.put("password", password);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> httpEntity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(uri.toUri(), httpEntity, String.class);

            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("validatePayPassword error: {}", e.getMessage());
            return false;
        }
    }

    public boolean orderMenu(Long storeId, String plateNum, Integer cost, String password) {
        if (!validatePayPassword(plateNum, storeId, password)) {
            log.error("비밀번호 검증 실패");
            return false;
        }

        try {
            UriComponents uri = UriComponentsBuilder
                    .fromHttpUrl(platePayUrl + "/api/v1/order-histories/")
                    .build()
                    .encode();

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("storeId", storeId);
            requestBody.put("plateNum", plateNum);
            requestBody.put("cost", cost);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> httpEntity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<String> response = restTemplate.postForEntity(uri.toUri(), httpEntity, String.class);

            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("orderMenu error: {}", e.getMessage());
            return false;
        }
    }

}
