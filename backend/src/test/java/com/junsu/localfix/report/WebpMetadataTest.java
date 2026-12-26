package com.junsu.localfix.report;

import com.junsu.localfix.storage.StorageService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class WebpMetadataTest {

    // 크롬이 만든 16x8 WebP (왼쪽 빨강, 오른쪽 파랑)
    private static final byte[] PHOTO = Base64.getDecoder().decode(
            "UklGRjwAAABXRUJQVlA4IDAAAABwAQCdASoQAAgAAsBMJaACdAFAAAD+8Ms//o+//rb//Wh/rb+tt/9tD03//rQTQAA=");

    private static final byte[] PHOTO_CHUNK = Arrays.copyOfRange(PHOTO, 12, PHOTO.length);

    private byte[] join(byte[]... parts) {

        ByteBuffer joined = ByteBuffer.allocate(Arrays.stream(parts).mapToInt(part -> part.length).sum());
        for (byte[] part : parts) {
            joined.put(part);
        }
        return joined.array();
    }

    private byte[] chunk(String name, byte[] data) {

        return ByteBuffer.allocate(8 + data.length + data.length % 2).order(ByteOrder.LITTLE_ENDIAN)
                .put(ascii(name)).putInt(data.length).put(data).array();
    }

    private byte[] webp(byte[]... chunks) {
        return chunk("RIFF", join(ascii("WEBP"), join(chunks)));
    }

    // flags: 0x20 색 정보, 0x08 EXIF, 0x04 XMP
    private byte[] vp8x(int flags) {
        return chunk("VP8X", new byte[]{(byte) flags, 0, 0, 0, 15, 0, 0, 7, 0, 0});
    }

    private byte[] ascii(String text) {
        return text.getBytes(StandardCharsets.US_ASCII);
    }

    private byte[] upload(byte[] bytes) throws Exception {

        StorageService storageService = mock(StorageService.class);
        new ImageController(storageService).upload(new MockMultipartFile("file", "photo.webp", "image/webp", bytes));

        ArgumentCaptor<byte[]> saved = ArgumentCaptor.forClass(byte[].class);
        verify(storageService).save(any(), saved.capture(), any());
        return saved.getValue();
    }

    @Test
    void EXIF와_XMP만_지우고_사진과_색_정보는_그대로_저장한다() throws Exception {

        byte[] color = chunk("ICCP", ascii("color"));
        byte[] exif = chunk("EXIF", ascii("II*\0GPSLatitude 37.5"));
        byte[] xmp = chunk("XMP ", ascii("<exif:GPSLatitude>37,30N</exif:GPSLatitude>"));

        byte[] saved = upload(webp(vp8x(0x2C), color, PHOTO_CHUNK, exif, xmp));

        assertThat(saved).isEqualTo(webp(vp8x(0x20), color, PHOTO_CHUNK));
        assertThat(new String(saved, StandardCharsets.ISO_8859_1)).doesNotContain("GPS", "EXIF", "XMP");
    }

    @Test
    void 위치_정보가_없는_사진은_한_바이트도_바꾸지_않는다() throws Exception {

        assertThat(upload(PHOTO)).isEqualTo(PHOTO);
    }

    @Test
    void 사진_뒤에_몰래_붙인_내용도_지운다() throws Exception {

        assertThat(upload(join(PHOTO, ascii("GPSLatitude")))).isEqualTo(PHOTO);
        assertThat(upload(webp(PHOTO_CHUNK, chunk("abcd", ascii("GPSLatitude"))))).isEqualTo(PHOTO);
    }

    @Test
    void 깨졌거나_사진이_없으면_거절한다() {

        byte[] hugeChunk = PHOTO.clone();
        Arrays.fill(hugeChunk, 16, 20, (byte) 0xFF);

        for (byte[] broken : new byte[][]{
                new byte[0], ascii("RIFF0000WEBP"), Arrays.copyOf(PHOTO, 40), hugeChunk, webp(vp8x(0))
        }) {
            assertThatThrownBy(() -> upload(broken))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("손상되었거나");
        }
    }
}
