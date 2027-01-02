import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import styles from "./ProductItem.module.scss";
import ProductRating from "../productRating/ProductRating";
import { calculateAverageRating, shortenText } from "../../../utils";
import DOMPurify from "dompurify";
import { ADD_TO_CART, saveCartDB } from "../../../redux/features/cart/cartSlice";
import { ProductImage } from "../../../utils/productImageFallback";

const getProductStatus = (product) => product?.productStatus || "active";

const getProductStatusMeta = (product) => {
  const status = getProductStatus(product);
  const quantity =
    product?.onlineStock !== undefined && product?.onlineStock !== null
      ? Number(product.onlineStock || 0)
      : Number(product?.quantity || 0);
  const consignmentAvailability = Array.isArray(product?.consignmentAvailability)
    ? product.consignmentAvailability
    : [];

  if (status === "out_of_stock") {
    return {
      tone: "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200",
      label: "暫時缺貨・可查詢",
      actionLabel: "WhatsApp 查詢",
      purchasable: false,
      reason: "此商品暫時缺貨，可透過聯絡我們查詢。",
    };
  }

  if (status === "discontinued") {
    return {
      tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300",
      label: "已下架",
      actionLabel: "已下架",
      purchasable: false,
      reason: "此商品已下架或停產。",
    };
  }

  if (quantity <= 0) {
    if (consignmentAvailability.length > 0) {
      return {
        tone: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
        label: "寄售點可查詢",
        actionLabel: "WhatsApp 查詢",
        purchasable: false,
        reason: "此商品可透過 WhatsApp 查詢寄售點供應。",
      };
    }

    return {
      tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300",
      label: "可查詢",
      actionLabel: "WhatsApp 查詢",
      purchasable: false,
      reason: "此商品網頁暫未能購買。",
    };
  }

  return {
    tone: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
    label: "可加入購物車",
    actionLabel: "加入購物車",
    purchasable: true,
    reason: "",
  };
};

const WHATSAPP_NUMBER = "85366157169";
const whatsappEnquiryUrl = (name) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `你好，我想查詢「${name || "商品"}」嘅供應同購買方法。`
  )}`;

const ProductItem = ({ product, grid, _id, name, price, regularPrice }) => {
  const dispatch = useDispatch();
  const { currentUser } = useSelector((state) => state.user);

  const addToCart = (item) => {
    dispatch(ADD_TO_CART(item));
    if (currentUser) {
      dispatch(
        saveCartDB({ cartItems: JSON.parse(localStorage.getItem("cartItems")) })
      );
    }
  };

  const averageRating = calculateAverageRating(product?.ratings || []);
  const hasDiscount = Number(regularPrice) > Number(price);
  const isGrid = grid;
  const statusMeta = getProductStatusMeta(product);
  const isPurchasable = statusMeta.purchasable;
  const isDiscontinued = getProductStatus(product) === "discontinued";

  if (!isGrid) {
    return (
      <div className={`${styles.list} rounded-[1.35rem] border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-white`}>
        <Link to={`/product-details/${_id}`} className={styles.listImageLink}>
          <div className={styles.listImageShell}>
            <ProductImage
              product={product}
              alt={name}
              className={styles.listImage}
              fallbackClassName={styles.listImageFallback}
            />
          </div>
        </Link>

        <div className={styles.listContent}>
          <div className={styles.listBadges}>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusMeta.tone}`}>
              {statusMeta.label}
            </span>
          </div>

          <Link to={`/product-details/${_id}`} className="transition hover:text-emerald-700">
            <h4 className={styles.listTitle}>{shortenText(name, 72)}</h4>
          </Link>

          <ProductRating
            averageRating={averageRating}
            noOfRatings={product?.ratings?.length || 0}
          />

          {product?.description && (
            <div
              className={styles.listDescription}
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(shortenText(product.description, 120)),
              }}
            />
          )}
        </div>

        <div className={styles.listAction}>
          <p className={styles.listPrice}>
            {hasDiscount && (
              <del className="mr-2 text-sm font-medium text-zinc-400">
                MOP${regularPrice}
              </del>
            )}
            MOP${price}
          </p>

          {!isPurchasable && !isDiscontinued ? (
            <a
              href={whatsappEnquiryUrl(name)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.listButton} ${styles.listButtonPrimary}`}
            >
              {statusMeta.actionLabel}
            </a>
          ) : !isPurchasable ? (
            <button
              type="button"
              disabled
              className={`${styles.listButton} ${styles.listButtonDisabled}`}
            >
              {statusMeta.actionLabel}
            </button>
          ) : (
            <button
              type="button"
              className={`${styles.listButton} ${styles.listButtonPrimary}`}
              onClick={() => addToCart(product)}
            >
              {statusMeta.actionLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex h-full min-h-[320px] w-full max-w-none flex-col overflow-hidden rounded-[1.35rem] border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white">
      <Link to={`/product-details/${_id}`}>
        <div className="aspect-[4/4.2] overflow-hidden bg-[#f7f8f4] dark:bg-zinc-900">
          <ProductImage
            product={product}
            alt={name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <div className="mb-3">
          <div className="mb-2 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusMeta.tone}`}>
              {statusMeta.label}
            </span>
          </div>

          <h4 className="line-clamp-2 min-h-[3rem] text-[15px] font-medium leading-6 text-zinc-950 dark:text-white">
            {name}
          </h4>

          <div className="mt-3 min-h-[1.25rem]">
            <ProductRating
              averageRating={averageRating}
              noOfRatings={product?.ratings?.length || 0}
            />
          </div>

          <p className="mt-3 flex items-center gap-2">
            {hasDiscount && (
              <del className="text-sm text-zinc-400">MOP${regularPrice}</del>
            )}
            <span className="text-base font-semibold text-zinc-950 dark:text-white">{`MOP$${price}`}</span>
          </p>
        </div>

        {!isPurchasable && !isDiscontinued ? (
          <a
            href={whatsappEnquiryUrl(name)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto w-full rounded-full bg-emerald-700 py-3 text-center text-sm font-medium text-white transition hover:bg-emerald-800"
          >
            {statusMeta.actionLabel}
          </a>
        ) : !isPurchasable ? (
          <button
            type="button"
            disabled
            className="mt-auto w-full rounded-full bg-zinc-200 py-3 text-sm font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"
          >
            {statusMeta.actionLabel}
          </button>
        ) : (
          <button
            type="button"
            className="mt-auto w-full rounded-full bg-zinc-950 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            onClick={() => addToCart(product)}
          >
            {statusMeta.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductItem;
