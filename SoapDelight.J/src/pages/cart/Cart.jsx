import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ADD_TO_CART,
  CALCULATE_SUBTOTAL,
  CALCULATE_TOTAL_QUANTITY,
  CLEAR_CART,
  DECREASE_CART,
  REMOVE_FROM_CART,
  SELECT_DELIVERY_METHOD,
  getCartDB,
  selectCartItems,
  selectCartTotalAmount,
  selectCouponDiscountAmount,
  selectProductCartItems,
  selectProductSubtotal,
  selectSelectedDeliveryMethod,
  getDeliveryMethodLabel,
  LOCAL_PICKUP_METHOD,
  saveCartDB,
} from "../../redux/features/cart/cartSlice";
import { SAVE_PAYMENT_METHOD } from "../../redux/features/checkout/checkoutSlice";
import { selectIsLoggedIn } from "../../redux/user/userSlice";
import { getProducts } from "../../redux/features/product/productSlice";
import { isCouponValid } from "../../redux/features/coupon/couponSlice";
import shippingMethodService from "../../redux/features/shippingMethod/shippingMethodService";
import VerifyCoupon from "../../components/verifyCoupon/VerifyCoupon";
import { FaMinus, FaPlus, FaRegImage, FaTrashAlt } from "react-icons/fa";
import { toast } from "react-toastify";

import { formatMoney } from "../../utils";
import NativeSelect from "../../components/nativeSelect/NativeSelect";
import { REMOVE_COUPON } from "../../redux/features/coupon/couponSlice";

const mapShippingMethodToDeliveryOption = (method) => {
  const fee = Number(method?.fee || 0);
  const isPickup = Boolean(method?.isPickup);

  return {
    _id: isPickup ? LOCAL_PICKUP_METHOD._id : method?._id,
    name: method?.name || LOCAL_PICKUP_METHOD.name,
    category: "Shipping",
    brand: "Shipping",
    price: String(fee),
    regularPrice: String(fee),
    quantity: 999,
    cartQuantity: 1,
    shippingMethodId: method?._id,
    code: method?.code,
    region: method?.region,
    currency: method?.currency || "MOP",
    isPickup,
    estimatedDeliveryTime: method?.estimatedDeliveryTime,
    description: method?.description,
  };
};

const CartImage = ({ image, name }) => {
  const [failed, setFailed] = useState(false);
  const src = Array.isArray(image) ? image[0] : image;

  if (!src || failed) {
    return (
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-400 dark:bg-zinc-900">
        <FaRegImage size={22} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "購物車商品"}
      className="h-24 w-24 shrink-0 rounded-lg object-cover"
      onError={() => setFailed(true)}
    />
  );
};

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const productItems = useSelector(selectProductCartItems);
  const cartTotalAmount = useSelector(selectCartTotalAmount);
  const productSubtotal = useSelector(selectProductSubtotal);
  const couponDiscountAmount = useSelector(selectCouponDiscountAmount);
  const selectedDeliveryMethod = useSelector(selectSelectedDeliveryMethod);
  const { coupon } = useSelector((state) => state.coupon);
  const { products = [] } = useSelector((state) => state.product);
  const { currentUser } = useSelector((state) => state.user);
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const [shippingMethodOptions, setShippingMethodOptions] = useState([]);
  const [shippingMethodStatus, setShippingMethodStatus] = useState("idle");
  const hasValidCoupon = isCouponValid(coupon);
  const showCouponSummary = hasValidCoupon && couponDiscountAmount > 0;
  const subtotalAfterDiscount = Math.max(
    productSubtotal - couponDiscountAmount,
    0
  );
  const shippingOptions = products.filter((item) => item?.category === "Shipping");
  const hasRealProducts = productItems.length > 0;
  const deliveryFee = Number(selectedDeliveryMethod?.price || 0);
  const fallbackDeliveryOptions = [LOCAL_PICKUP_METHOD, ...shippingOptions];
  const baseDeliveryOptions =
    shippingMethodStatus === "ready" && shippingMethodOptions.length > 0
      ? shippingMethodOptions
      : fallbackDeliveryOptions;
  const deliveryOptions =
    selectedDeliveryMethod &&
    !baseDeliveryOptions.some((option) => String(option._id) === String(selectedDeliveryMethod._id))
      ? [selectedDeliveryMethod, ...baseDeliveryOptions]
      : baseDeliveryOptions;
  const selectedDeliveryId = selectedDeliveryMethod?._id ? String(selectedDeliveryMethod._id) : "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (currentUser) {
      dispatch(getCartDB());
    }
  }, [currentUser, dispatch]);

  useEffect(() => {
    dispatch(CALCULATE_SUBTOTAL({ coupon }));
    dispatch(CALCULATE_TOTAL_QUANTITY());
  }, [cartItems, dispatch, coupon]);

  useEffect(() => {
    if (!products.length) {
      dispatch(getProducts());
    }
  }, [dispatch, products.length]);

  useEffect(() => {
    let isMounted = true;

    const loadShippingMethods = async () => {
      try {
        const methods = await shippingMethodService.getActiveShippingMethods();
        if (!isMounted) return;

        if (Array.isArray(methods) && methods.length > 0) {
          setShippingMethodOptions(methods.map(mapShippingMethodToDeliveryOption));
          setShippingMethodStatus("ready");
          return;
        }

        console.warn(
          "Shipping methods API returned no active methods. Falling back to product-based shipping options."
        );
        setShippingMethodOptions([]);
        setShippingMethodStatus("fallback");
      } catch (error) {
        if (!isMounted) return;
        console.warn(
          "Shipping methods API failed. Falling back to product-based shipping options.",
          error?.message || error
        );
        setShippingMethodOptions([]);
        setShippingMethodStatus("fallback");
      }
    };

    loadShippingMethods();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCheckout = () => {
    if (!hasRealProducts) return;
    if (!selectedDeliveryMethod) {
      toast.info("請先選擇送貨方式。");
      return;
    }
    dispatch(SAVE_PAYMENT_METHOD("stripe"));
    if (currentUser || isLoggedIn) {
      navigate("/checkout-details");
    } else {
      navigate("/sign-in?redirect=cart");
    }
  };

  const syncCartToDB = () => {
    if (!currentUser) return;

    dispatch(
      saveCartDB({ cartItems: JSON.parse(localStorage.getItem("cartItems") || "[]") })
    );
  };

  const increaseQuantity = (item) => {
    dispatch(ADD_TO_CART(item));
    syncCartToDB();
  };

  const decreaseQuantity = (item) => {
    if (Number(item.cartQuantity || 0) <= 1) return;
    dispatch(DECREASE_CART(item));
    syncCartToDB();
  };

  const removeCartItem = (item) => {
    dispatch(REMOVE_FROM_CART(item));
    syncCartToDB();
  };

  const clearCartItems = () => {
    dispatch(CLEAR_CART());
    dispatch(REMOVE_COUPON());

    if (currentUser) {
      dispatch(saveCartDB({ cartItems: [] }));
    }
  };

  const handleDeliverySelection = (methodId) => {
    const method = deliveryOptions.find(
      (option) => String(option._id) === String(methodId)
    );
    if (!method) return;
    dispatch(SELECT_DELIVERY_METHOD(method));
    dispatch(CALCULATE_SUBTOTAL({ coupon }));

    if (currentUser) {
      dispatch(
        saveCartDB({ cartItems: JSON.parse(localStorage.getItem("cartItems") || "[]") })
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#fbfcfa] px-5 py-10 text-zinc-950 dark:bg-zinc-950 dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-emerald-700">
              訂單確認
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              購物車
            </h1>
            <p className="mt-3 text-zinc-600 dark:text-zinc-300">
              結帳前請確認你選購的手作商品。
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 px-6 text-sm font-medium text-zinc-900 transition hover:border-zinc-950 dark:border-zinc-700 dark:text-white dark:hover:border-zinc-300"
          >
            繼續選購
          </Link>
        </div>

        {!hasRealProducts ? (
          <section className="rounded-[1.5rem] border border-zinc-200 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-3xl font-semibold text-zinc-950 dark:text-white">
              購物車是空的。
            </h2>
            <p className="mt-3 text-zinc-600 dark:text-zinc-300">
              你的購物車暫時沒有商品。
            </p>
            <Link
              to="/shop"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-950 px-7 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              繼續選購
            </Link>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <section className="space-y-4">
              {productItems.map((item) => {
                const {
                  _id,
                  name = "未命名商品",
                  price = 0,
                  image,
                  cartQuantity = 1,
                  quantity,
                  onlineStock,
                  category,
                } = item;
                const maxQuantity =
                  onlineStock !== undefined && onlineStock !== null
                    ? Number(onlineStock || 0)
                    : Number(quantity || 0);
                const canIncrease =
                  maxQuantity > 0 && cartQuantity < maxQuantity;
                const itemTotal = Number(price || 0) * Number(cartQuantity || 0);

                return (
                  <article
                    key={_id}
                    className="rounded-[1.25rem] border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-5"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <Link to={`/product-details/${_id}`} className="shrink-0">
                        <CartImage image={image} name={name} />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col justify-between gap-3 md:flex-row">
                          <div>
                            {category && (
                              <p className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-700">
                                {category}
                              </p>
                            )}
                            <Link
                              to={`/product-details/${_id}`}
                              className="mt-1 block text-xl font-semibold text-zinc-950 transition hover:text-emerald-800 dark:text-white"
                            >
                              {name}
                            </Link>
                            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                              單價：{formatMoney(price)}
                            </p>
                          </div>

                          <div className="text-left md:text-right">
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                              商品小計
                            </p>
                            <p className="mt-1 text-xl font-semibold">
                              {formatMoney(itemTotal)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="inline-flex w-fit min-h-11 items-center overflow-hidden rounded-full border border-zinc-200 dark:border-zinc-800">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item)}
                              disabled={cartQuantity <= 1}
                              className="flex h-11 w-12 items-center justify-center text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300 dark:text-zinc-200 dark:hover:bg-zinc-900"
                              aria-label={`減少 ${name} 數量`}
                            >
                              <FaMinus size={12} />
                            </button>
                            <span className="min-w-12 text-center text-sm font-medium">
                              {cartQuantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => increaseQuantity(item)}
                              disabled={!canIncrease}
                              className="flex h-11 w-12 items-center justify-center text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-300 dark:text-zinc-200 dark:hover:bg-zinc-900"
                              aria-label={`增加 ${name} 數量`}
                            >
                              <FaPlus size={12} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeCartItem(item)}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-600 transition hover:border-red-200 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-300"
                          >
                            <FaTrashAlt size={13} />
                            移除
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={clearCartItems}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-300 px-6 text-sm font-medium text-zinc-700 transition hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-200"
                >
                  清除購物車
                </button>
              </div>
            </section>

            <aside className="w-full min-w-0 border-0 lg:sticky lg:top-24 lg:self-start">
              <div className="w-full rounded-[1.5rem] border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <h2 className="text-2xl font-semibold tracking-tight">
                  訂單摘要
                </h2>
                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      商品小計
                    </span>
                    <span className="font-medium">
                      {formatMoney(productSubtotal)}
                    </span>
                  </div>

                  {showCouponSummary && (
                    <>
                      <div className="flex items-start justify-between gap-4 text-emerald-700 dark:text-emerald-300">
                        <div>
                          <p>優惠</p>
                          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            {coupon.name}
                            {coupon.discount ? ` (${coupon.discount}% off)` : ""}
                          </p>
                        </div>
                        <span className="font-medium">
                          -{formatMoney(couponDiscountAmount)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          優惠後小計
                        </span>
                        <span className="font-medium">
                          {formatMoney(subtotalAfterDiscount)}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="rounded-[1.25rem] border border-zinc-200 bg-[#f7faf6] p-4 dark:border-zinc-800 dark:bg-zinc-900">
                    <label
                      htmlFor="delivery-method"
                      className="text-sm font-semibold text-zinc-950 dark:text-white"
                    >
                      送貨方式
                    </label>
                    <NativeSelect
                      id="delivery-method"
                      value={selectedDeliveryId}
                      onChangeValue={handleDeliverySelection}
                      className="mt-3 block min-h-12 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-sm text-zinc-950 outline-none transition focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    >
                      <option value="" disabled>
                        請先選擇送貨方式
                      </option>
                      {deliveryOptions.map((method) => (
                        <option key={String(method._id)} value={String(method._id)}>
                          {getDeliveryMethodLabel(method.name)}
                        </option>
                      ))}
                    </NativeSelect>
                    <div className="mt-3 flex items-center justify-between gap-4 text-sm">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        運費
                      </span>
                      <span className="font-medium text-zinc-950 dark:text-white">
                        {selectedDeliveryMethod
                          ? formatMoney(deliveryFee)
                          : "選擇送貨方式後計算"}
                      </span>
                    </div>
                    {!selectedDeliveryMethod && (
                      <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                        請先選擇送貨方式
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                  <VerifyCoupon />
                </div>

                <div className="mt-6 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold">總數</span>
                    <span className="text-3xl font-semibold">
                      {formatMoney(cartTotalAmount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={!hasRealProducts || !selectedDeliveryMethod}
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-zinc-950 px-7 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    前往結帳
                  </button>
                  <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedDeliveryMethod
                      ? "如有需要，系統會在結帳前請你登入。"
                      : "請先選擇送貨方式。"}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};

export default Cart;
