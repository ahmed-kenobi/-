from fastapi import HTTPException


def todo():
    """علامة مؤقتة: احذفوا استدعاءها من الدالة بعد ما تبرمجونها."""
    raise HTTPException(status_code=501, detail="Not implemented yet")
