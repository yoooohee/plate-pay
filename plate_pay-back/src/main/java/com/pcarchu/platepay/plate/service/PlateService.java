package com.pcarchu.platepay.plate.service;

import org.springframework.web.multipart.MultipartFile;

public interface PlateService {
    void enter(Long parkingLotId, MultipartFile image, String accessToken);
    void leave(Long parkingLotId, MultipartFile image, String accessToken);
}
