import logging
import uuid
from functools import lru_cache
from io import BytesIO
from urllib.parse import quote

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from PIL import Image

from app.deps import get_current_user
from app.config import (
    MINIO_ENDPOINT,
    MINIO_ACCESS_KEY,
    MINIO_SECRET_KEY,
    MINIO_BUCKET,
    MINIO_REGION,
)

router = APIRouter(prefix="/api/upload", tags=["上传"])
logger = logging.getLogger(__name__)

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
}
TYPE_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
}
MAX_SIZE = 10 * 1024 * 1024  # 10MB


@lru_cache(maxsize=1)
def _get_s3_client():
    """创建指向本地 MinIO 的 S3 客户端，复用以减少连接开销。"""
    return boto3.client(
        "s3",
        endpoint_url=MINIO_ENDPOINT,
        aws_access_key_id=MINIO_ACCESS_KEY,
        aws_secret_access_key=MINIO_SECRET_KEY,
        region_name=MINIO_REGION,
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
            connect_timeout=5,
            read_timeout=30,
            retries={"max_attempts": 3, "mode": "standard"},
        ),
    )


def _public_url(object_key: str) -> str:
    """MinIO 公共读 URL：http://localhost:9000/blog-images/文件名。"""
    return f"{MINIO_ENDPOINT}/{MINIO_BUCKET}/{quote(object_key)}"


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    _: dict = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, f"不支持的文件类型: {file.content_type}")

    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, "文件大小不能超过 10MB")
    if not content:
        raise HTTPException(400, "上传文件为空")

    # 检测图片方向，用于前端选择合适的展示比例
    orientation = "landscape"
    try:
        with Image.open(BytesIO(content)) as img:
            width, height = img.size
            orientation = "landscape" if width >= height else "portrait"
    except Exception:
        # SVG 等格式 Pillow 可能无法解析，不影响上传
        pass

    ext = TYPE_EXTENSIONS[file.content_type]
    object_key = f"{uuid.uuid4().hex}.{ext}"

    try:
        _get_s3_client().put_object(
            Bucket=MINIO_BUCKET,
            Key=object_key,
            Body=content,
            ContentType=file.content_type,
            CacheControl="public, max-age=31536000, immutable",
        )
    except (BotoCoreError, ClientError):
        logger.exception("MinIO upload failed: bucket=%s key=%s", MINIO_BUCKET, object_key)
        raise HTTPException(502, "图片上传失败，请检查 MinIO 服务是否可用")

    return {"url": _public_url(object_key), "orientation": orientation}
