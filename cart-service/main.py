from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, List
import uvicorn

app = FastAPI(title="cart-service", version="0.1.0")


class CartItem(BaseModel):
  product_id: str
  quantity: int = Field(gt=0)
  price: float = 0.0
  product: dict | None = None  # placeholder to align with frontend expectations


class Cart(BaseModel):
  items: List[CartItem]
  subtotal: float
  total: float


# Simple in-memory store keyed by user token (or 'guest')
store: Dict[str, List[CartItem]] = {}


def get_user_key(authorization: str | None = None) -> str:
  if authorization and authorization.lower().startswith("bearer "):
    return authorization[7:]
  return "guest"


def compute_totals(items: List[CartItem]) -> Cart:
  subtotal = sum(item.price * item.quantity for item in items)
  total = subtotal  # no shipping/tax in stub
  return Cart(items=items, subtotal=subtotal, total=total)


@app.get("/health")
def health():
  return {"status": "healthy", "service": "cart-service"}


@app.get("/api/cart", response_model=Cart)
def get_cart(user_key: str = Depends(get_user_key)):
  items = store.get(user_key, [])
  return compute_totals(items)


class AddBody(BaseModel):
  product_id: str
  quantity: int = Field(gt=0)
  price: float | None = None


@app.post("/api/cart/add", response_model=Cart)
def add_to_cart(body: AddBody, user_key: str = Depends(get_user_key)):
  items = store.get(user_key, []).copy()
  existing = next((i for i in items if i.product_id == body.product_id), None)
  price = body.price or (existing.price if existing else 0.0)
  if existing:
    existing.quantity += body.quantity
    existing.price = price
  else:
    items.append(CartItem(product_id=body.product_id, quantity=body.quantity, price=price))
  store[user_key] = items
  return compute_totals(items)


class UpdateBody(BaseModel):
  product_id: str
  quantity: int
  price: float | None = None


@app.put("/api/cart/update", response_model=Cart)
def update_cart(body: UpdateBody, user_key: str = Depends(get_user_key)):
  items = store.get(user_key, []).copy()
  found = False
  for idx, item in enumerate(items):
    if item.product_id == body.product_id:
      found = True
      if body.quantity <= 0:
        items.pop(idx)
      else:
        price = body.price if body.price is not None else item.price
        items[idx] = CartItem(product_id=item.product_id, quantity=body.quantity, price=price)
      break
  if not found and body.quantity > 0:
    items.append(CartItem(product_id=body.product_id, quantity=body.quantity, price=body.price or 0.0))
  store[user_key] = items
  return compute_totals(items)


@app.delete("/api/cart/remove/{product_id}", response_model=Cart)
def remove_from_cart(product_id: str, user_key: str = Depends(get_user_key)):
  items = [i for i in store.get(user_key, []) if i.product_id != product_id]
  store[user_key] = items
  return compute_totals(items)


if __name__ == "__main__":
  uvicorn.run(app, host="0.0.0.0", port=8013)

