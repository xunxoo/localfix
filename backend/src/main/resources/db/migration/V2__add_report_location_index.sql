-- 반경 검색(중복 판별) 쿼리가 category/status로 먼저 좁힌 뒤 위경도 바운딩 박스로
-- 추가로 좁히므로, 이 네 컬럼 순서의 복합 인덱스가 하버사인 계산 전 필터링을 커버한다.
CREATE INDEX idx_reports_category_status_location
    ON reports (category, status, latitude, longitude);
