"""
General product routes (categories, search alias)
"""
from fastapi import APIRouter, Depends, Query
from config.database import get_mongodb
from services.product_service import ProductService

router = APIRouter(prefix="/api", tags=["products-general"])


async def get_product_service(db=Depends(get_mongodb)):
    return ProductService(db)


@router.get("/search")
async def search_products(q: str = Query("", min_length=1), limit: int = Query(10, ge=1, le=100), service: ProductService = Depends(get_product_service)):
    """
    Search products by keyword (alias to /api/products/search/{keyword})
    Supports query param `q` to match frontend expectation.
    """
    products = await service.search_products(q, limit=limit)
    return {"products": products, "count": len(products)}


@router.get("/categories")
async def list_categories(service: ProductService = Depends(get_product_service)):
    """
    List distinct product categories.
    """
    categories = await service.list_categories()
    return {"categories": categories, "count": len(categories)}

