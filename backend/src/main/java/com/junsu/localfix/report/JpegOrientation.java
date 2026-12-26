package com.junsu.localfix.report;

import java.awt.Graphics2D;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.nio.BufferUnderflowException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

// 휴대폰은 사진을 돌려 저장하는 대신 EXIF에 "이만큼 돌려서 보여줘"(orientation 1~8)라고 적는다.
// 재인코딩하면 EXIF가 지워지므로, 그 전에 값을 읽어 픽셀을 직접 돌려 놓는다.
final class JpegOrientation {

    private static final int NORMAL = 1;

    private JpegOrientation() {
    }

    // JPEG가 아니거나 EXIF가 없거나 깨져 있으면 1(그대로)
    static int read(byte[] jpeg) {

        try {
            return find(ByteBuffer.wrap(jpeg));
        } catch (BufferUnderflowException | IllegalArgumentException | IndexOutOfBoundsException e) {
            return NORMAL;
        }
    }

    private static int find(ByteBuffer jpeg) {

        if (jpeg.getShort() != (short) 0xFFD8) {
            return NORMAL;
        }

        while (true) {

            int marker = jpeg.getShort() & 0xFFFF;

            // 0xFFDA부터는 사진 데이터라 EXIF가 더 나오지 않는다
            if (marker < 0xFF01 || marker == 0xFFDA) {
                return NORMAL;
            }

            int length = (jpeg.getShort() & 0xFFFF) - 2;

            // APP1 구역이면서 "Exif\0\0"로 시작하는 것 (XMP도 APP1을 쓴다)
            if (marker == 0xFFE1 && length > 6
                    && jpeg.getInt(jpeg.position()) == 0x45786966 && jpeg.getShort(jpeg.position() + 4) == 0) {
                return findInTiff(jpeg.slice(jpeg.position() + 6, length - 6));
            }

            jpeg.position(jpeg.position() + length);
        }
    }

    private static int findInTiff(ByteBuffer tiff) {

        tiff.order(tiff.getShort(0) == 0x4949 ? ByteOrder.LITTLE_ENDIAN : ByteOrder.BIG_ENDIAN);

        int directory = tiff.getInt(4);
        int entryCount = tiff.getShort(directory) & 0xFFFF;

        for (int i = 0; i < entryCount; i++) {

            int entry = directory + 2 + i * 12;

            if (tiff.getShort(entry) == 0x0112) {
                int orientation = tiff.getShort(entry + 8);
                return orientation >= 1 && orientation <= 8 ? orientation : NORMAL;
            }
        }

        return NORMAL;
    }

    static BufferedImage apply(BufferedImage image, int orientation) {

        if (orientation == NORMAL) {
            return image;
        }

        int w = image.getWidth();
        int h = image.getHeight();

        // 원래 (x, y)가 옮겨 갈 자리: x' = m00x + m01y + m02, y' = m10x + m11y + m12 (인자 순서는 m00, m10, m01, m11, m02, m12)
        AffineTransform transform = switch (orientation) {
            case 2 -> new AffineTransform(-1, 0, 0, 1, w, 0);
            case 3 -> new AffineTransform(-1, 0, 0, -1, w, h);
            case 4 -> new AffineTransform(1, 0, 0, -1, 0, h);
            case 5 -> new AffineTransform(0, 1, 1, 0, 0, 0);
            case 6 -> new AffineTransform(0, 1, -1, 0, h, 0);
            case 7 -> new AffineTransform(0, -1, -1, 0, h, w);
            default -> new AffineTransform(0, -1, 1, 0, 0, w);
        };

        boolean sideways = orientation >= 5;
        int type = image.getType() == BufferedImage.TYPE_CUSTOM ? BufferedImage.TYPE_INT_RGB : image.getType();
        BufferedImage rotated = new BufferedImage(sideways ? h : w, sideways ? w : h, type);

        Graphics2D graphics = rotated.createGraphics();
        graphics.drawImage(image, transform, null);
        graphics.dispose();

        return rotated;
    }
}
