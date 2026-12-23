-- Made-up sellers and items for development and tests. Run with: npm run seed
-- Their photos are in seed-files, laid out as in file storage, and must be copied there too.
-- Running it again starts these items afresh and touches nothing else.
-- The phones are not valid mobile numbers, so nobody can sign in as these sellers.
BEGIN;

INSERT INTO users (phone, display_name, verified_at) VALUES
    ('+84100000001', 'Chị Hoa', now()),
    ('+84100000002', 'Anh Nam', now()),
    ('+84100000003', 'Cô Lan', now()),
    ('+84100000004', 'Anh Dũng', now())
ON CONFLICT (phone) DO NOTHING;

DELETE FROM items WHERE owner_id IN (SELECT id FROM users WHERE phone LIKE '+8410000000_');

CREATE TEMP TABLE seed ON COMMIT DROP AS
SELECT ('00000000-0000-4000-8000-00000000000' || n)::uuid AS id,
    ('00000000-0000-4000-9000-00000000000' || n)::uuid AS photo, seed.*
FROM (VALUES
    -- Days count from today: bought ago, warranty left, must go in, posted ago.
    (1, 1, 'sofa', 'Sofa vải 3 chỗ màu xám', 'Nhà Mộc', '210 × 88 × 80 cm', 'Vải bố, khung gỗ sồi', 5200000, 9800000, 275, 'Nhà Mộc', 455, '["receipt", "warranty"]', 'nhu-moi', 'Một vết xước nhỏ ở chân sau bên trái, không nhìn thấy khi kê sát tường.', 'Phường Bình Thạnh', 12, 1.0),
    (2, 2, 'tu-lanh', 'Tủ lạnh inverter 236 lít', 'Bắc Cực', '55 × 62 × 155 cm', NULL, 4600000, 7490000, 410, 'Bắc Cực Việt Nam', 320, '["receipt", "warranty", "insurance", "manual"]', 'tot', 'Mặt cửa có vài vết xước mờ.', 'Phường Tân Bình', 5, 2.0),
    (3, 3, 'giuong', 'Giường gỗ 1m6 kèm nệm', 'Nhà Mộc', '160 × 200 cm', 'Gỗ cao su', 3900000, 8200000, 560, 'Nhà Mộc', -195, '["receipt"]', 'tot', NULL, 'Phường Phú Nhuận', 30, 3.0),
    (4, 1, 'may-giat', 'Máy giặt cửa trước 9 kg', 'Sóng Biển', '60 × 56 × 85 cm', NULL, 5800000, 9290000, 190, 'Sóng Biển', 540, '["receipt", "warranty", "manual"]', 'nhu-moi', NULL, 'Phường Bình Thạnh', 12, 1.2),
    (5, 4, 'ban-ghe', 'Bộ bàn ăn mặt đá kèm 6 ghế bọc nệm, phù hợp căn hộ nhỏ', 'Góc Bếp', 'Bàn 120 × 70 × 75 cm', 'Mặt đá, chân thép', 2700000, 5600000, 330, 'Góc Bếp', 35, '["receipt", "warranty"]', 'tot', 'Một ghế bị sờn nhẹ ở mép nệm.', 'Phường Thủ Đức', 30, 4.0),
    (6, 3, 'den', 'Đèn cây phòng khách', 'Ánh', 'Cao 158 cm', 'Thép sơn đen, chụp vải', 450000, 890000, 120, NULL, NULL, '[]', 'nhu-moi', NULL, 'Phường Phú Nhuận', 30, 5.0),
    (7, 2, 'ban-ghe', 'Ghế làm việc lưng lưới', 'Thẳng Lưng', '65 × 65 × 118 cm', NULL, 1350000, 2900000, 20, 'Thẳng Lưng', 345, '["receipt", "warranty"]', 'nhu-moi', NULL, 'Phường Tân Bình', 30, 6.0),
    (8, 4, 'sofa', 'Sofa góc bọc da màu nâu', 'Phòng Khách Việt', '260 × 160 × 82 cm', 'Da công nghiệp, khung thép', 11500000, 21000000, 240, 'Phòng Khách Việt', 855, '["receipt", "warranty"]', 'tot', 'Đệm ngồi bên phải hơi lún.', 'Phường Thủ Đức', 20, 7.0)
) AS seed (n, seller, category, name, brand, size, material, price, price_paid, bought, warranty, warranty_left, papers, condition, flaws, ward, go_in, posted);

INSERT INTO items (id, owner_id, category, name, brand, size, material, purchased_on, purchase_time, price_paid, listed)
SELECT seed.id, users.id, category, name, brand, size, material, current_date - bought, '10:30', price_paid, true
FROM seed JOIN users ON phone = '+8410000000' || seller;

-- The size is only a stand-in, because SQL cannot see the files.
INSERT INTO item_files (id, item_id, kind, name, content_type, size, storage_key)
SELECT photo, id, 'photo', 'photo.jpg', 'image/jpeg', 1, 'items/' || id || '/photo.jpg' FROM seed;

INSERT INTO coverages (item_id, kind, provider, starts_on, ends_on, transferable)
SELECT id, 'warranty', warranty, current_date - bought, current_date + warranty_left, true
FROM seed WHERE warranty IS NOT NULL;

INSERT INTO listings (id, item_id, seller_id, status, price, condition, flaws, ward, city, must_go_by, item, category, warranty_ends_on, search_text, published_at)
SELECT
    seed.id, seed.id, users.id, 'published', price, condition, flaws, ward, 'TP. Hồ Chí Minh', current_date + go_in,
    jsonb_strip_nulls(jsonb_build_object(
        'category', category, 'name', name, 'brand', brand, 'size', size, 'material', material,
        'purchasedOn', current_date - bought, 'purchaseTime', '10:30', 'pricePaid', price_paid,
        'warranty', CASE WHEN warranty IS NOT NULL THEN
            jsonb_build_object('provider', warranty, 'endsOn', current_date + warranty_left, 'transferable', true) END,
        'photos', jsonb_build_array(photo), 'papers', papers::jsonb
    )),
    category, current_date + warranty_left,
    -- The same as plain() in the listings module: small letters without marks.
    replace(regexp_replace(normalize(lower(translate(concat_ws(' ', name, brand, ward, 'TP. Hồ Chí Minh'), 'Đ', 'đ')), NFD),
        '[\u0300-\u036f]', '', 'g'), 'đ', 'd'),
    now() - posted * interval '1 day'
FROM seed JOIN users ON phone = '+8410000000' || seller;

COMMIT;
