import aiosmtplib
from email.mime.text import MIMEText

from app.core.config import settings
from app.core.logging import logger


async def send_email(to: str, subject: str, body: str) -> bool:
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.info("email_skipped_dev_mode", to=to, subject=subject)
        return True

    message = MIMEText(body, "html")
    message["From"] = settings.EMAIL_FROM
    message["To"] = to
    message["Subject"] = subject

    await aiosmtplib.send(
        message,
        hostname=settings.SMTP_HOST,
        port=settings.SMTP_PORT,
        username=settings.SMTP_USER,
        password=settings.SMTP_PASSWORD,
        start_tls=True,
    )
    return True


def verification_email_html(name: str, link: str) -> str:
    return f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
      <h1 style="color:#bfff00;">Pramaan</h1>
      <p>Hi {name},</p>
      <p>Verify your email to activate your Professional Passport.</p>
      <a href="{link}" style="background:#bfff00;color:#0a0a0a;padding:12px 24px;text-decoration:none;font-weight:bold;border-radius:999px;display:inline-block;">Verify Email</a>
      <p style="color:#666;font-size:12px;">Don't Claim. Prove.</p>
    </div>
    """


def reset_password_email_html(name: str, link: str) -> str:
    return f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
      <h1 style="color:#bfff00;">Pramaan</h1>
      <p>Hi {name},</p>
      <p>Click below to reset your password. This link expires in 1 hour.</p>
      <a href="{link}" style="background:#bfff00;color:#0a0a0a;padding:12px 24px;text-decoration:none;font-weight:bold;border-radius:999px;display:inline-block;">Reset Password</a>
    </div>
    """
