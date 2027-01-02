import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FILTER_BY_CATEGORY,
  FILTER_BY_PRICE,
  FILTER_BY_SEARCH,
} from "../../../redux/features/product/filtersSlice";
import { GET_PRICE_RANGE } from "../../../redux/features/product/productSlice";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const ProductFilter = () => {
  const { products, minPrice, maxPrice } = useSelector(
    (state) => state.product
  );
  const [category, setCategory] = useState("All");
  const [price, setPrice] = useState(null);
  // Slider bounds come from the loaded catalogue (GET_PRICE_RANGE); the
  // selected range defaults to the full range instead of a hardcoded
  // $50-$1,500 that disagreed with the slider maximum.
  const priceRange =
    price ??
    (Number.isFinite(minPrice) && Number.isFinite(maxPrice)
      ? [minPrice, maxPrice]
      : [0, 0]);

  const dispatch = useDispatch();
  const visibleProducts = products?.filter(
    (product) => product.category !== "Shipping"
  );

  const allCategories = [
    "All",
    ...new Set(visibleProducts?.map((product) => product.category)),
  ];


  useEffect(() => {
    dispatch(GET_PRICE_RANGE({ products }));
  }, [dispatch, products]);

  const filterProductCategory = (cat) => {
    setCategory(cat);
    dispatch(FILTER_BY_CATEGORY({ products, category: cat }));
  };

  useEffect(() => {
    if (price) dispatch(FILTER_BY_PRICE({ products, price }));
  }, [dispatch, products, price]);


  const clearFilters = () => {
    setCategory("All");
    setPrice([minPrice, maxPrice]);
    dispatch(FILTER_BY_CATEGORY({ products, category: "All" }));
    dispatch(FILTER_BY_SEARCH({ products, search: "" }));
    // Search text lives in ProductList; tell it to clear too.
    window.dispatchEvent(new Event("soapdelight:clear-shop-search"));
  };

  return (
    <div className="space-y-8 text-zinc-900 dark:text-white">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
          篩選
        </p>
        <h3 className="mt-2 text-lg font-semibold tracking-tight">
          收窄選購範圍
        </h3>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
          分類
        </h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`rounded-full border px-4 py-2 text-sm transition ${
                category === cat
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
              }`}
              onClick={() => filterProductCategory(cat)}
            >
              {cat === "All" ? `全部 (${visibleProducts?.length || 0})` : `${cat} (${visibleProducts?.filter((p) => p.category === cat).length || 0})`}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">
            價格
          </h4>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            MOP${priceRange[0]} - MOP${priceRange[1]}
          </span>
        </div>
        <div className="mt-5 px-1">
          <Slider
            range
            min={minPrice}
            max={maxPrice}
            value={priceRange}
            onChange={(nextPrice) => setPrice(nextPrice)}
            trackStyle={[{ backgroundColor: "#18181b", height: 4 }]}
            handleStyle={[
              {
                borderColor: "#18181b",
                backgroundColor: "#18181b",
                opacity: 1,
              },
              {
                borderColor: "#18181b",
                backgroundColor: "#18181b",
                opacity: 1,
              },
            ]}
            railStyle={{ backgroundColor: "#e4e4e7", height: 4 }}
          />
        </div>
        <div className="mt-4 flex items-center gap-2">
          <input
            type="number"
            aria-label="最低價格"
            className="min-h-10 w-full min-w-0 rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            value={priceRange[0]}
            min={minPrice}
            max={priceRange[1]}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setPrice([Math.min(v, priceRange[1]), priceRange[1]]);
            }}
          />
          <span className="text-zinc-400">–</span>
          <input
            type="number"
            aria-label="最高價格"
            className="min-h-10 w-full min-w-0 rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            value={priceRange[1]}
            min={priceRange[0]}
            max={maxPrice}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setPrice([priceRange[0], Math.max(v, priceRange[0])]);
            }}
          />
        </div>
      </div>

      <div>
        <button
          type="button"
          className="inline-flex min-h-10 items-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900 dark:hover:text-white"
          onClick={clearFilters}
        >
          清除篩選
        </button>
      </div>
    </div>
  );
};

export default ProductFilter;
