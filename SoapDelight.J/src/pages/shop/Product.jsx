import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import styles from "./Product.module.scss";

import { FaSlidersH, FaTimes } from "react-icons/fa";
import {
//   GET_PRICE_RANGE,
  getProducts,
  selectIsLoading,
//   selectProducts,
} from "../../redux/features/product/productSlice";
import ProductList from "../../components/product/productList/ProductList";
import ProductFilter from "../../components/product/productFilter/ProductFilter";

const Product = () => {
//   const products = useSelector(selectProducts);
  const dispatch = useDispatch();

  const [showFilter, setShowFilter] = useState(false);
  const {isLoading, products} = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(getProducts());
    window.scrollTo(0, 0);
  }, [dispatch]);
//   console.log(products);

//   useEffect(() => {
//     dispatch(
//     //   GET_PRICE_RANGE({
//     //     products: products,
//     //   })
//     );
//   }, [dispatch, products]);

  const toggleFilter = () => {
    setShowFilter(!showFilter);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fbfcfa] px-4 py-6 text-zinc-950 dark:bg-zinc-950 dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl overflow-x-hidden">
        <section className="mb-6 rounded-[1.75rem] border border-zinc-200 bg-white px-6 py-6 dark:border-zinc-800 dark:bg-zinc-950 sm:px-8">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-emerald-700">
            商品系列
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            選購
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-300 sm:text-base sm:leading-7">
            由手作護理、香氣蠟燭、陶瓷器物到生活禮品，慢慢選一件適合日常或送禮的作品。部分商品可透過 WhatsApp 查詢寄賣點供應。
          </p>
        </section>

        <div className="mb-4 flex justify-end lg:hidden">
          <button
            type="button"
            onClick={toggleFilter}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition hover:border-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          >
            {showFilter ? <FaTimes size={14} /> : <FaSlidersH size={14} />}
            {showFilter ? "關閉篩選" : "篩選"}
          </button>
        </div>

        {showFilter && (
          <div
            className="fixed inset-0 z-40 bg-zinc-950/20 backdrop-blur-[1px] lg:hidden"
            onClick={() => setShowFilter(false)}
          />
        )}

        <div className="grid min-w-0 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside
            className={`${
              showFilter
                ? "fixed inset-x-4 top-20 z-50 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[1.5rem] border border-zinc-200 bg-white p-5 shadow-[0_18px_50px_rgba(24,24,27,0.12)] dark:border-zinc-800 dark:bg-zinc-950 lg:static lg:max-h-none lg:shadow-none"
                : "hidden lg:sticky lg:top-24 lg:block lg:self-start lg:rounded-[1.5rem] lg:border lg:border-zinc-200 lg:bg-white lg:p-5 dark:lg:border-zinc-800 dark:lg:bg-zinc-950"
            }`}
          >
            <ProductFilter />
          </aside>

          <div className={`${styles.content} min-w-0`}>
            {isLoading && !products?.length ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="正在載入商品">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="animate-pulse rounded-[1.35rem] border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                    <div className="aspect-[4/4.2] rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
                    <div className="mt-4 h-4 w-2/3 rounded bg-zinc-100 dark:bg-zinc-900" />
                    <div className="mt-2 h-4 w-1/3 rounded bg-zinc-100 dark:bg-zinc-900" />
                  </div>
                ))}
              </div>
            ) : (
              <ProductList products={products} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Product;
