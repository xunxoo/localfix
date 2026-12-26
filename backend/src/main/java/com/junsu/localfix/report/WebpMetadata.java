package com.junsu.localfix.report;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Set;

// ImageIO는 WebP를 읽고 쓰지 못해 JPG처럼 다시 저장할 수 없다.
// 대신 WebP를 이루는 조각(chunk) 중 사진을 보여주는 데 필요한 것만 남긴다 (EXIF, XMP의 GPS가 빠진다).
final class WebpMetadata {

    private static final Set<String> IMAGE_CHUNKS = Set.of("VP8 ", "VP8L", "ANMF");
    private static final Set<String> SUPPORT_CHUNKS = Set.of("VP8X", "ALPH", "ANIM", "ICCP");

    private static final int HAS_EXIF_OR_XMP = 0x08 | 0x04;

    private WebpMetadata() {
    }

    // WebP가 아니거나 깨져 있으면 null. 화질은 그대로다
    static byte[] strip(byte[] webp) {

        if (webp.length < 12 || !"RIFF".equals(name(webp, 0)) || !"WEBP".equals(name(webp, 8))) {
            return null;
        }

        ByteBuffer in = ByteBuffer.wrap(webp).order(ByteOrder.LITTLE_ENDIAN);
        // 마지막 조각의 채움 바이트가 빠진 파일도 있어 1바이트를 더 둔다
        ByteBuffer out = ByteBuffer.allocate(webp.length + 1).order(ByteOrder.LITTLE_ENDIAN);
        out.put(webp, 0, 12);

        long end = 8 + Integer.toUnsignedLong(in.getInt(4));

        if (end > webp.length) {
            return null;
        }

        boolean hasImage = false;
        int position = 12;

        while (position + 8 <= end) {

            String name = name(webp, position);
            long size = Integer.toUnsignedLong(in.getInt(position + 4));

            if (position + 8 + size > end) {
                return null;
            }

            if (IMAGE_CHUNKS.contains(name) || SUPPORT_CHUNKS.contains(name)) {

                int start = out.position();
                out.put(webp, position, 8 + (int) size);

                if (size % 2 == 1) {
                    out.put((byte) 0);
                }

                // VP8X의 첫 바이트에는 어떤 조각이 들어 있는지 적혀 있다
                if ("VP8X".equals(name) && size > 0) {
                    out.put(start + 8, (byte) (out.get(start + 8) & ~HAS_EXIF_OR_XMP));
                }

                hasImage |= IMAGE_CHUNKS.contains(name);
            }

            position = (int) Math.min(position + 8 + size + size % 2, end);
        }

        if (!hasImage) {
            return null;
        }

        out.putInt(4, out.position() - 8);

        return Arrays.copyOf(out.array(), out.position());
    }

    private static String name(byte[] bytes, int offset) {
        return new String(bytes, offset, 4, StandardCharsets.ISO_8859_1);
    }
}
