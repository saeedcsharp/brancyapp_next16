import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "react-i18next";
import { MethodType } from "brancy/helper/api";
import { getClientMediaBaseUrl } from "brancy/helper/apiBaseUrl";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { LanguageKey } from "brancy/i18n/languageKeys";
import { IProduct_FullProduct, IProduct_ShortProduct } from "brancy/models/interfaces";
import { BaseNodeProps, NodeData } from "brancy/components/messages/aiflow/flowNode/types";
import styles from "./ProductNode.module.css";

const basePictureUrl = getClientMediaBaseUrl();

export interface ProductNodeProps extends BaseNodeProps {
  onOpenProductPicker?: () => void;
}

export const ProductNode: React.FC<ProductNodeProps> = ({ node, onOpenProductPicker }) => {
  const { t } = useTranslation();
  const { data: session } = useSession();

  const productId: string = node.data?.productId ?? "";
  const storedTitle: string = node.data?.title ?? "";
  const storedImageUrl: string = node.data?.imageUrl ?? "";

  const [fetchedMeta, setFetchedMeta] = useState<{ productId: string; title: string; imageUrl: string } | null>(null);

  useEffect(() => {
    if (!session?.user?.isShopper || !productId || (storedTitle && storedImageUrl)) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await clientFetchApi<boolean, IProduct_ShortProduct>("/api/product/getShortProduct", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: [{ key: "productId", value: productId }],
          onUploadProgress: undefined,
        });
        if (!cancelled && res.succeeded && res.value) {
          setFetchedMeta({
            productId,
            title: res.value.title || "",
            imageUrl: res.value.thumbnailMediaUrl || "",
          });
        }
      } catch {
        // Keep fallback productId label when hydration fails
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session, productId, storedTitle, storedImageUrl]);

  const resolvedTitle = storedTitle || (fetchedMeta?.productId === productId ? fetchedMeta.title : "") || productId;
  const resolvedImageUrl = storedImageUrl || (fetchedMeta?.productId === productId ? fetchedMeta.imageUrl : "");

  const handleOpenPicker = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onOpenProductPicker?.();
  };

  return (
    <div className={styles.container}>
      {productId && (
        <div className={styles.selectedCard}>
          {resolvedImageUrl ? (
            <img
              className={styles.thumbnail}
              src={basePictureUrl + resolvedImageUrl}
              alt={resolvedTitle}
              draggable={false}
            />
          ) : (
            <div className={styles.thumbnailPlaceholder} aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
          )}
          <div className={styles.productInfo}>
            <span className={styles.productTitle} title={resolvedTitle}>
              {resolvedTitle}
            </span>
          </div>
        </div>
      )}
      <button
        type="button"
        className={styles.selectButton}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={handleOpenPicker}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" />
        </svg>
        <span>{t(LanguageKey.New_Flow_product_select)}</span>
      </button>
    </div>
  );
};

export const getProductNodeHeight = (node: NodeData): number => (node.data?.productId ? 116 : 64);

export const productNodeClassName = styles.nodeContainer;
