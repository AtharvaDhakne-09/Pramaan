from fastapi import HTTPException, status


class AppException(HTTPException):
    def __init__(self, status_code: int, code: str, message: str, details: dict | None = None):
        super().__init__(
            status_code=status_code,
            detail={"code": code, "message": message, "details": details or {}},
        )


def not_found(resource: str, identifier: str = "") -> AppException:
    msg = f"{resource} not found" + (f": {identifier}" if identifier else "")
    return AppException(status.HTTP_404_NOT_FOUND, "NOT_FOUND", msg)


def unauthorized(message: str = "Authentication required") -> AppException:
    return AppException(status.HTTP_401_UNAUTHORIZED, "UNAUTHORIZED", message)


def forbidden(message: str = "You do not have permission to perform this action") -> AppException:
    return AppException(status.HTTP_403_FORBIDDEN, "FORBIDDEN", message)


def bad_request(message: str, details: dict | None = None) -> AppException:
    return AppException(status.HTTP_400_BAD_REQUEST, "BAD_REQUEST", message, details)


def conflict(message: str) -> AppException:
    return AppException(status.HTTP_409_CONFLICT, "CONFLICT", message)
