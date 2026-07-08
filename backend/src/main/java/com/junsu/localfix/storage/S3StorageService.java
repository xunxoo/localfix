package com.junsu.localfix.storage;

import com.junsu.localfix.common.exception.ImageFileNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.IOException;
import java.time.Duration;

// 배포 환경 이미지 저장소. 자격증명은 코드에 없음 — EC2 IAM Role의 기본 자격증명 체인을 사용한다.
@Service
@Profile("prod")
public class S3StorageService implements StorageService {

    private static final Duration PRESIGNED_URL_TTL = Duration.ofMinutes(10);

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    public S3StorageService(S3Client s3Client, S3Presigner s3Presigner) {
        this.s3Client = s3Client;
        this.s3Presigner = s3Presigner;
    }

    @Override
    public void save(String fileName, byte[] content, String contentType) {

        StorageService.validateFileName(fileName);

        s3Client.putObject(
                PutObjectRequest.builder()
                        .bucket(bucketName)
                        .key(fileName)
                        .contentType(contentType)
                        .build(),
                RequestBody.fromBytes(content)
        );
    }

    @Override
    public byte[] read(String fileName) {

        StorageService.validateFileName(fileName);

        try (ResponseInputStream<GetObjectResponse> response = s3Client.getObject(
                GetObjectRequest.builder().bucket(bucketName).key(fileName).build()
        )) {

            return response.readAllBytes();

        } catch (NoSuchKeyException e) {

            throw new ImageFileNotFoundException("지정한 이미지 파일을 찾을 수 없습니다: " + fileName);

        } catch (IOException e) {

            throw new ImageFileNotFoundException("이미지 파일을 읽는 중 오류가 발생했습니다: " + e.getMessage());
        }
    }

    @Override
    public String presignedUrl(String fileName) {

        StorageService.validateFileName(fileName);

        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(PRESIGNED_URL_TTL)
                .getObjectRequest(b -> b.bucket(bucketName).key(fileName))
                .build();

        return s3Presigner.presignGetObject(presignRequest).url().toString();
    }
}
