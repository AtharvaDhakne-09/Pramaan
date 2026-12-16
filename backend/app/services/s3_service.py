import io
import uuid
from typing import BinaryIO, Optional

import boto3
from botocore.client import Config
from botocore.exceptions import ClientError

from app.core.config import settings


class S3Service:
    def __init__(self):
        self.client = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            region_name=settings.S3_REGION,
            config=Config(signature_version="s3v4"),
        )
        self.bucket = settings.S3_BUCKET

    def ensure_bucket(self):
        try:
            self.client.head_bucket(Bucket=self.bucket)
        except ClientError:
            self.client.create_bucket(Bucket=self.bucket)

    def upload_file(self, file_obj: BinaryIO, filename: str, content_type: str, folder: str = "uploads") -> dict:
        ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "bin"
        key = f"{folder}/{uuid.uuid4().hex}.{ext}"
        self.client.upload_fileobj(
            file_obj,
            self.bucket,
            key,
            ExtraArgs={"ContentType": content_type},
        )
        return {
            "key": key,
            "url": f"{settings.S3_PUBLIC_URL}/{key}",
        }

    def generate_presigned_url(self, key: str, expires_in: int = 3600) -> str:
        return self.client.generate_presigned_url(
            "get_object",
            Params={"Bucket": self.bucket, "Key": key},
            ExpiresIn=expires_in,
        )

    def delete_file(self, key: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=key)

    def download_file(self, key: str) -> bytes:
        buffer = io.BytesIO()
        self.client.download_fileobj(self.bucket, key, buffer)
        buffer.seek(0)
        return buffer.read()


_s3: Optional[S3Service] = None


def get_s3_service() -> S3Service:
    global _s3
    if _s3 is None:
        _s3 = S3Service()
        try:
            _s3.ensure_bucket()
        except Exception:
            pass
    return _s3
