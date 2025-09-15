-- ===== 초기화 (FK 고려해 자식 테이블부터) =====
DELETE FROM inout_history;
DELETE FROM car;
DELETE FROM member_roles;
DELETE FROM member;
DELETE FROM parking_lot;

-- ===== MEMBER =====
INSERT INTO member (member_uid, mod_dt, reg_dt, name, email, phone_num, login_type, is_active, pay_pwd)
VALUES
    (1, '2025-09-05 10:00:00', '2025-09-05 10:00:00', '홍길동', 'gil@platepay.com',  '010-1111-2222', 'KAKAO', TRUE, '{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab'),
    (2, '2025-09-05 10:05:00', '2025-09-05 10:05:00', '김철수', 'chul@platepay.com', '010-2222-3333', 'GOOGLE', TRUE, '{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab'),
    (3, '2025-09-05 10:10:00', '2025-09-05 10:10:00', '이영희', 'lee@platepay.com',  '010-3333-4444', 'LOCAL',  FALSE,'{bcrypt}$2a$10$abcdefgEXAMPLEabcdefgEXAMPLEabcdefgEXAMPLEab');

-- ===== MEMBER_ROLES =====
INSERT INTO member_roles (member_id, role) VALUES
                                               (1, 'ROLE_USER'),
                                               (2, 'ROLE_USER'),
                                               (2, 'ROLE_ADMIN'),
                                               (3, 'ROLE_USER');

-- ===== CAR =====
INSERT INTO car (mod_dt, reg_dt, car_model, nickname, plate_num, member_id, car_year_model) VALUES
                                                                                                ('2025-09-05 10:20:00', '2025-09-05 10:20:00', 'Avante',   '출퇴근용', '12가3456', 1, '2019'),
                                                                                                ('2025-09-05 10:22:00', '2025-09-05 10:22:00', 'Sorento',  '주말용',   '34나7890', 1, '2021'),
                                                                                                ('2025-09-05 10:25:00', '2025-09-05 10:25:00', 'Model 3',  '메인',     '56다1234', 2, '2022'),
                                                                                                ('2025-09-05 10:27:00', '2025-09-05 10:27:00', 'Sonata',   '회사차',   '78라5678', 2, '2020'),
                                                                                                ('2025-09-05 10:30:00', '2025-09-05 10:30:00', 'Carnival', '패밀리',   '90마1111', 3, '2018'),
                                                                                                ('2025-09-05 10:33:00', '2025-09-05 10:33:00', 'GV70',     '장거리',   '12바2222', 3, '2023');

-- ===== PARKING LOT =====
INSERT INTO parking_lot (parking_lot_uid, parking_log_name, latitude, longitude, address, road_address)
VALUES
    (1, 'PlatePay 강남점', 37.4979, 127.0276, '서울특별시 강남구 테헤란로 123', '서울 강남구 테헤란로 123'),
    (2, 'PlatePay 판교점', 37.3943, 127.1107, '경기도 성남시 분당구 판교로 456', '성남시 판교로 456'),
    (3, 'PlatePay 부산점', 35.1796, 129.0756, '부산광역시 해운대구 해운대로 789', '부산 해운대로 789');

-- ===== INOUT HISTORY =====
INSERT INTO inout_history (inout_history_uid, parking_lot_id, car_id, account_uid, in_time, out_time, status)
VALUES
    (101, 1, 1, 1, '2025-09-05 10:40:00', NULL, 'PARKED'),
    (102, 1, 2, 1, '2025-09-05 10:45:00', '2025-09-05 12:00:00', 'EXITED'),
    (103, 2, 3, 2, '2025-09-05 11:00:00', NULL, 'PARKED'),
    (104, 2, 4, 2, '2025-09-05 11:10:00', '2025-09-05 12:30:00', 'EXITED'),
    (105, 3, 5, 3, '2025-09-05 11:20:00', NULL, 'PARKED'),
    (106, 3, 6, 3, '2025-09-05 11:25:00', '2025-09-05 13:00:00', 'EXITED');
