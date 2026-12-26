package com.junsu.localfix.report;

import com.junsu.localfix.storage.StorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class ImageOrientationTest {

    private static final int WIDTH = 64;
    private static final int HEIGHT = 32;

    // 왼쪽 위 빨강, 오른쪽 위 파랑, 아래는 흰색인 JPEG
    private byte[] jpeg() throws Exception {

        BufferedImage image = new BufferedImage(WIDTH, HEIGHT, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = image.createGraphics();
        graphics.setColor(Color.WHITE);
        graphics.fillRect(0, 0, WIDTH, HEIGHT);
        graphics.setColor(Color.RED);
        graphics.fillRect(0, 0, WIDTH / 2, HEIGHT / 2);
        graphics.setColor(Color.BLUE);
        graphics.fillRect(WIDTH / 2, 0, WIDTH / 2, HEIGHT / 2);
        graphics.dispose();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "jpg", out);
        return out.toByteArray();
    }

    // 방향과 GPS 구역이 든 EXIF를 JPEG 맨 앞에 끼워 넣는다
    private byte[] withExif(byte[] jpeg, int orientation, ByteOrder order) {

        ByteBuffer exif = ByteBuffer.allocate(4 + 6 + 8 + 2 + 24 + 4 + 2 + 12 + 4);
        exif.putShort((short) 0xFFE1).putShort((short) (exif.capacity() - 2));
        exif.put("Exif\0\0".getBytes(StandardCharsets.US_ASCII));
        exif.order(order);
        exif.putShort((short) (order == ByteOrder.LITTLE_ENDIAN ? 0x4949 : 0x4D4D)).putShort((short) 42).putInt(8);
        exif.putShort((short) 2);
        exif.putShort((short) 0x0112).putShort((short) 3).putInt(1).putShort((short) orientation).putShort((short) 0);
        exif.putShort((short) 0x8825).putShort((short) 4).putInt(1).putInt(38);
        exif.putInt(0);
        exif.putShort((short) 1).putShort((short) 1).putShort((short) 2).putInt(2).put("N\0\0\0".getBytes(StandardCharsets.US_ASCII));
        exif.putInt(0);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(jpeg, 0, 2);
        out.writeBytes(exif.array());
        out.write(jpeg, 2, jpeg.length - 2);
        return out.toByteArray();
    }

    private byte[] upload(byte[] bytes) throws Exception {

        StorageService storageService = mock(StorageService.class);
        new ImageController(storageService).upload(new MockMultipartFile("file", "photo.jpg", "image/jpeg", bytes));

        ArgumentCaptor<byte[]> saved = ArgumentCaptor.forClass(byte[].class);
        verify(storageService).save(any(), saved.capture(), any());
        return saved.getValue();
    }

    private String cornerOf(BufferedImage image, Color color) {

        int right = image.getWidth() - 4;
        int bottom = image.getHeight() - 4;
        int[][] points = {{4, 4}, {right, 4}, {4, bottom}, {right, bottom}};
        String[] names = {"왼쪽위", "오른쪽위", "왼쪽아래", "오른쪽아래"};

        for (int i = 0; i < points.length; i++) {
            Color actual = new Color(image.getRGB(points[i][0], points[i][1]));
            if (Math.abs(actual.getRed() - color.getRed()) < 60
                    && Math.abs(actual.getGreen() - color.getGreen()) < 60
                    && Math.abs(actual.getBlue() - color.getBlue()) < 60) {
                return names[i];
            }
        }
        return "없음";
    }

    @ParameterizedTest
    @CsvSource({
            "1, 왼쪽위, 오른쪽위", "2, 오른쪽위, 왼쪽위", "3, 오른쪽아래, 왼쪽아래", "4, 왼쪽아래, 오른쪽아래",
            "5, 왼쪽위, 왼쪽아래", "6, 오른쪽위, 오른쪽아래", "7, 오른쪽아래, 오른쪽위", "8, 왼쪽아래, 왼쪽위"
    })
    void EXIF_방향대로_돌려_저장하고_EXIF는_지운다(int orientation, String red, String blue) throws Exception {

        for (ByteOrder order : new ByteOrder[]{ByteOrder.BIG_ENDIAN, ByteOrder.LITTLE_ENDIAN}) {

            byte[] saved = upload(withExif(jpeg(), orientation, order));
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(saved));

            assertThat(image.getWidth()).isEqualTo(orientation >= 5 ? HEIGHT : WIDTH);
            assertThat(cornerOf(image, Color.RED)).isEqualTo(red);
            assertThat(cornerOf(image, Color.BLUE)).isEqualTo(blue);
            assertThat(new String(saved, StandardCharsets.ISO_8859_1)).doesNotContain("Exif");
        }
    }

    @Test
    void EXIF가_없거나_중간에_잘려도_그대로_둔다() throws Exception {

        assertThat(ImageIO.read(new ByteArrayInputStream(upload(jpeg()))).getWidth()).isEqualTo(WIDTH);

        byte[] broken = withExif(jpeg(), 6, ByteOrder.BIG_ENDIAN);
        assertThat(JpegOrientation.read(Arrays.copyOf(broken, 20))).isEqualTo(1);
        assertThat(JpegOrientation.read(new byte[0])).isEqualTo(1);
    }

    @Test
    void 아주_큰_사진은_줄여서_저장한다() throws Exception {

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(8000, 6000, BufferedImage.TYPE_BYTE_GRAY), "jpg", out);

        assertThat(ImageIO.read(new ByteArrayInputStream(upload(out.toByteArray()))).getWidth()).isEqualTo(4000);
    }
}
