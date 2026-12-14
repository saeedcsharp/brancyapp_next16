import { getClientMediaBaseUrl } from "brancy/helper/apiBaseUrl";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { Modifier } from "@dnd-kit/core";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSession } from "next-auth/react";
import React, { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  internalNotify,
  InternalResponseType,
  NotifType,
  notify,
  ResponseType,
} from "brancy/components/notifications/notificationBox";
import { convertHeicToJpeg } from "brancy/helper/convertHeicToJPEG";
import { LanguageKey } from "brancy/i18n";
import styles from "./5-media.module.css";
import { UploadFile } from "brancy/helper/api";
import Compressor from "compressorjs";
import ProgressBar from "brancy/components/design/progressBar/progressBar";
import { IProduct_Media, ISuggestedMedia } from "brancy/models/interfaces";
import { MediaType } from "brancy/models/enums";
const basePictureUrl = getClientMediaBaseUrl();
const MAX_UPLOADS = 5;

const restrictToHorizontalAxis: Modifier = ({ transform }) => ({
  ...transform,
  y: 0,
});

// Only newly uploaded media can become the product cover in the create flow.
function canBeCover(media: IProduct_Media): boolean {
  return (
    !media.isDefault &&
    !media.key &&
    !media.fromSuggestion &&
    !media.isUploading &&
    !media.isHidden &&
    !!media.thumbnailMediaUrl
  );
}

interface MediaProps {
  coverUrl: string;
  productMedia: IProduct_Media[];
  mediaSuggested: ISuggestedMedia;
  toggleNext: { toggle: boolean; isNext: boolean };
  upadteCteateFromMeida: (isNext: boolean, media: IProduct_Media[]) => void;
}

// Sortable item component
function SortableItem({
  media,
  index,
  onDelete,
  onReplace,
  onToggleVisibility,
  onSetCover,
}: {
  media: IProduct_Media;
  index: number;
  onDelete: (index: number) => void;
  onReplace: (index: number) => void;
  onToggleVisibility: (index: number) => void;
  onSetCover: (index: number) => void;
}) {
  const { t } = useTranslation();
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: index.toString(),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isUploading = media.isUploading;
  const progress = media.uploadProgress ?? 0;

  return (
    <div ref={setNodeRef} style={style}>
      <div className={styles.thumbnailmedia}>
        {/* ✅ IMAGE OR PROGRESS */}
        {isUploading ? (
          <div
            className={styles.thumbnailmediapicture}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}>
            <span style={{ fontSize: "12px", marginBottom: "6px" }}>Uploading...</span>
            <ProgressBar width={progress} />
          </div>
        ) : (
          <img
            className={`${styles.thumbnailmediapicture} ${media.isHidden ? "fadeDiv" : ""} ${media.isCover ? styles.coverselected : ""}`}
            role="button"
            title="ℹ️ media picture"
            src={media.base64Url}
          />
        )}

        {/* ✅ SETTINGS */}
        <div className={styles.thumbnailmediasetting}>
          <div className={styles.thumbnailmediatop}>
            <img
              className={styles.thumbnailicon}
              title="ℹ️ photo type"
              src={media.mediaType === MediaType.Image ? "/mediapicture.svg" : "/mediavideo.svg"}
            />
            {canBeCover(media) && (
              <img
                className={`${styles.thumbnailiconstg} ${media.isCover ? styles.coverbtnactive : styles.coverbtn}`}
                onClick={() => onSetCover(media.index)}
                title={media.isCover ? "ℹ️ selected as cover" : "ℹ️ change cover"}
                src="/cover.svg"
              />
            )}
          </div>

          {!isUploading && (
            <div className={styles.thumbnailmediabtn}>
              <img
                className={styles.thumbnailiconstg}
                title={media.isHidden ? "ℹ️ show" : "ℹ️ hide"}
                src={media.isHidden ? "/hide.svg" : "/icon-view.svg"}
                onClick={() => onToggleVisibility(media.index)}
              />

              {!media.isDefault && !media.key && !media.fromSuggestion && (
                <img
                  onClick={() => onReplace(media.index)}
                  className={styles.thumbnailiconstg}
                  title="ℹ️ replace"
                  src="/replacemedia.svg"
                />
              )}

              {!media.isDefault && (
                <img
                  className={styles.thumbnailiconstg}
                  onClick={() => onDelete(media.index)}
                  title="ℹ️ delete"
                  src="/deletemedia.svg"
                />
              )}
            </div>
          )}
        </div>

        {/* ✅ INFO BAR */}
        <div className={styles.thumbnailmediainfo}>
          {/* Drag disabled during upload */}
          <div className={styles.draghandle} {...(!isUploading ? { ...attributes, ...listeners } : {})}>
            <img
              style={{ width: "35px", opacity: isUploading ? 0.3 : 1 }}
              title="ℹ️ Drag to Move"
              src="/draginline.svg"
            />
          </div>

          <div
            className={`${styles.pictureorder} ${!media.isHidden ? styles.pictureorderfalse : ""}`}
            title={`ℹ️ show or hide ${index + 2}`}
            onClick={() => {
              if (isUploading) return;
              onToggleVisibility(media.index);
            }}>
            {index + 2}
          </div>

          {media.isCover ? (
            <div className={styles.covertag}>{t(LanguageKey.cover)}</div>
          ) : media.isDefault ? (
            <img style={{ width: "35px" }} title="ℹ️ Recently Uploaded" src="/instagram.svg" />
          ) : media.fromSuggestion ? (
            <img style={{ width: "35px" }} title="ℹ️ suggest picture" src="/new.svg" />
          ) : (
            <img style={{ width: "35px" }} title="ℹ️ Recently Uploaded" src="/new.svg" />
          )}
        </div>
      </div>
    </div>
  );
}

export default function Media({
  coverUrl,
  productMedia,
  mediaSuggested,
  upadteCteateFromMeida,
  toggleNext,
}: MediaProps) {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputRefReplace = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [productMediaInfo, setProductMediaInfo] = useState<IProduct_Media[]>(productMedia);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [popupImage, setPopupImage] = useState<string | null>(null);

  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // const _arrayBufferToBase64 = useCallback((buffer: ArrayBuffer): string => {
  //   return btoa(String.fromCharCode(...new Uint8Array(buffer)));
  // }, []);

  function _arrayBufferToBase64(buffer: ArrayBuffer) {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }
  const handleSpanClick = useCallback((index: number): void => {
    setProductMediaInfo((prev) =>
      prev.map((x) =>
        x.index !== index ? x : { ...x, isHidden: !x.isHidden, isCover: !x.isHidden ? false : x.isCover },
      ),
    );
  }, []);

  const handleSetCover = useCallback((index: number): void => {
    setProductMediaInfo((prev) => prev.map((x) => ({ ...x, isCover: x.index === index ? !x.isCover : false })));
  }, []);

  const handleSetPostCover = useCallback((): void => {
    setProductMediaInfo((prev) => prev.map((x) => ({ ...x, isCover: false })));
  }, []);

  const coverMedia = productMediaInfo.find((x) => x.isCover && canBeCover(x));
  const usePostCover = !coverMedia;

  function ImagePopup({ imageSrc, onClose }: { imageSrc: string; onClose: () => void }) {
    return (
      <div className="dialogBg" onClick={onClose}>
        <div className={styles.popupContent}>
          <div className={styles.closeButton} onClick={onClose}>
            <img src="/close-box.svg" alt="close" title="close" />
          </div>
          <img src={imageSrc} alt="Popup Image" />
        </div>
      </div>
    );
  }

  const compressAndUpload = useCallback(
    async (file: File) => {
      try {
        // Normalize empty MIME types (e.g. from iOS pickers) so Compressor accepts the image
        const normalizedFile =
          file.type.length > 0
            ? file
            : new File([file], file.name, { type: "image/jpeg", lastModified: file.lastModified });

        // 1) Compress image as JPEG with a matching .jpg filename
        const compressedFile = await new Promise<File>((resolve, reject) => {
          new Compressor(normalizedFile, {
            quality: 0.95,
            maxWidth: 700,
            maxHeight: 700,
            mimeType: "image/jpeg",
            success(result) {
              const baseName = normalizedFile.name.replace(/\.[^/.]+$/, "") || "image";
              resolve(
                new File([result], `${baseName}.jpg`, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                }),
              );
            },
            error(err) {
              reject(err);
            },
          });
        });

        // ------------------------------
        // CASE 1: Replace existing image
        // ------------------------------
        if (selectedIndex !== null) {
          // Insert temporary uploading state
          setProductMediaInfo((prev) =>
            prev.map((x) =>
              x.index !== selectedIndex
                ? x
                : {
                    ...x,
                    isUploading: true,
                    uploadProgress: 0,
                  },
            ),
          );

          // Upload with progress
          const upload = await UploadFile(session, compressedFile, (progress) => {
            setProductMediaInfo((prev) =>
              prev.map((x) =>
                x.index !== selectedIndex
                  ? x
                  : {
                      ...x,
                      uploadProgress: progress,
                    },
              ),
            );
          });

          if (!upload.fileName) {
            setProductMediaInfo((prev) =>
              prev.map((x) =>
                x.index !== selectedIndex
                  ? x
                  : {
                      ...x,
                      isUploading: false,
                      uploadProgress: 0,
                    },
              ),
            );
            return;
          }

          // Final update after upload finished
          setProductMediaInfo((prev) =>
            prev.map((x) =>
              x.index !== selectedIndex
                ? x
                : {
                    ...x,
                    isUploading: false,
                    base64Url: upload.showUrl,
                    thumbnailMediaUrl: upload.fileName,
                  },
            ),
          );

          return;
        }

        // ------------------------------
        // CASE 2: Add a new image at start
        // ------------------------------

        // Add temp item in uploading state
        const tempItem: IProduct_Media = {
          base64Url: "",
          childrenId: null,
          index: 0,
          isDefault: false,
          isHidden: false,
          mediaType: MediaType.Image,
          thumbnailMediaUrl: "",
          key: null,
          isUploading: true,
          uploadProgress: 0,
        };

        setProductMediaInfo((prev) => {
          const arr = [tempItem, ...prev];
          return arr.map((x, i) => ({ ...x, index: i }));
        });

        // Upload with progress listener
        const upload = await UploadFile(session, compressedFile, (progress) => {
          setProductMediaInfo((prev) => {
            const updated = [...prev];
            updated[0] = {
              ...updated[0],
              uploadProgress: progress,
            };
            return updated;
          });
        });

        if (!upload.fileName) {
          setProductMediaInfo((prev) => prev.filter((x) => !x.isUploading).map((x, i) => ({ ...x, index: i })));
          return;
        }

        // Replace temp item with real uploaded item
        setProductMediaInfo((prev) => {
          const updated = [...prev];
          updated[0] = {
            ...updated[0],
            isUploading: false,
            base64Url: upload.showUrl,
            thumbnailMediaUrl: upload.fileName,
          };
          return updated.map((x, i) => ({ ...x, index: i }));
        });
      } catch (error) {
        console.error("Image compression failed:", error);
        notify(ResponseType.Unexpected, NotifType.Error);

        if (selectedIndex !== null) {
          setProductMediaInfo((prev) =>
            prev.map((x) => (x.index !== selectedIndex ? x : { ...x, isUploading: false, uploadProgress: 0 })),
          );
        } else {
          // Remove uploading temp item if something fails
          setProductMediaInfo((prev) => prev.filter((x) => !x.isUploading).map((x, i) => ({ ...x, index: i })));
        }
      }
    },
    [selectedIndex, session],
  );

  const isSupportedImage = useCallback((file: File) => {
    return file.type.startsWith("image/") || file.type.length === 0;
  }, []);

  const processSelectedFile = useCallback(
    async (selectedFile: File) => {
      let file: File;
      try {
        file = await convertHeicToJpeg(selectedFile);
      } catch {
        internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
        return;
      }
      if (!isSupportedImage(file)) {
        internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
        return;
      }
      await compressAndUpload(file);
    },
    [compressAndUpload, isSupportedImage],
  );

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const selectedFile = e.target.files?.[0];
    e.target.value = "";
    if (!selectedFile) return;
    await processSelectedFile(selectedFile);
  };

  const handleUploadImage = () => {
    const customCount = productMediaInfo.filter((x) => !x.isDefault && !x.key && !x.fromSuggestion);
    if (customCount.length >= MAX_UPLOADS) {
      internalNotify(InternalResponseType.ExceedPermittedUploadMedia, NotifType.Warning);
      return;
    }
    if (inputRef.current) {
      setSelectedIndex(null);
      inputRef.current.click();
    }
  };

  const handleReplaceImage = (index: number) => {
    if (inputRefReplace.current) {
      setSelectedIndex(index);
      inputRefReplace.current.click();
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>): Promise<void> => {
    e.preventDefault();
    const customCount = productMediaInfo.filter((x) => !x.isDefault && !x.key && !x.fromSuggestion);
    if (customCount.length >= MAX_UPLOADS) {
      internalNotify(InternalResponseType.ExceedPermittedUploadMedia, NotifType.Warning);
      return;
    }
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      await processSelectedFile(droppedFile);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
  };

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setProductMediaInfo((items) => {
        const oldIndex = items.findIndex((item) => item.index.toString() === active.id);
        const newIndex = items.findIndex((item) => item.index.toString() === over.id);

        const newItems = arrayMove(items, oldIndex, newIndex);

        // Update indices after reordering
        return newItems.map((item, idx) => ({
          ...item,
          index: idx,
        }));
      });
    }
  };

  function handleDeleteCustomeMedia(index: number) {
    const newArray = productMediaInfo.filter((x) => x.index !== index);
    const reindexedArray = newArray.map((item, idx) => ({
      ...item,
      index: idx,
    }));
    setProductMediaInfo(reindexedArray);
  }

  const handleSuggestionClick = (key: string, url: string) => {
    const isAlreadySelected = productMediaInfo.some((item) => item.key === key);

    if (isAlreadySelected) {
      setProductMediaInfo((prev) => prev.filter((x) => x.key !== key));
    } else {
      const newMediaItem: IProduct_Media = {
        base64Url: "",
        childrenId: null,
        index: productMediaInfo.length,
        isDefault: false,
        isHidden: false,
        mediaType: MediaType.Image,
        thumbnailMediaUrl: url,
        key: key,
        fromSuggestion: true,
        suggestedIndex: 0,
        isUploading: false,
        uploadProgress: 0,
      };
      setProductMediaInfo([...productMediaInfo, newMediaItem]);
    }
  };

  useEffect(() => {
    if (loading) {
      setLoading(false);
      return;
    }
    upadteCteateFromMeida(toggleNext.isNext, productMediaInfo);
  }, [toggleNext]);

  useEffect(() => {
    const selectedIndices = productMediaInfo.filter((x) => x.key !== null).map((x) => x.key!);
    setSelectedSuggestions(selectedIndices);
  }, [productMediaInfo]);

  const remainingUploads = useMemo(() => {
    return MAX_UPLOADS - productMediaInfo.filter((x) => !x.isDefault && !x.key && !x.fromSuggestion).length;
  }, [productMediaInfo]);

  return (
    <>
      <div className={styles.Media} role="region" aria-label="Product Media Management">
        {popupImage && <ImagePopup imageSrc={popupImage} onClose={() => setPopupImage(null)} />}
        <div className="headerandinput">
          <div className="title" role="heading" aria-level={2}>
            {t(LanguageKey.product_mediatitle)}
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToHorizontalAxis]}
            onDragEnd={handleDragEnd}>
            <div className={styles.medialist} role="list" aria-label="Product Images">
              <div className={styles.thumbnailmedia}>
                <img
                  className={`${styles.thumbnailmediapicture} ${usePostCover ? styles.coverselected : ""}`}
                  title="ℹ️ instagram post picture"
                  alt="Instagram post cover image"
                  src={basePictureUrl + coverUrl}
                  role="img"
                />
                <div className={styles.thumbnailmediasetting}>
                  <div className={styles.thumbnailmediatop}>
                    <img
                      className={styles.thumbnailicon}
                      title="ℹ️ photo type"
                      alt="Media type icon"
                      src="/mediapicture.svg"
                      role="img"
                    />
                    <img
                      className={`${styles.thumbnailiconstg} ${usePostCover ? styles.coverbtnactive : styles.coverbtn}`}
                      onClick={handleSetPostCover}
                      title={usePostCover ? "ℹ️ selected as cover" : "ℹ️ change cover"}
                      src="/cover.svg"
                    />
                  </div>
                  <div className={styles.thumbnailmediabtn}>
                    <img
                      className={styles.thumbnailiconstg}
                      title="ℹ️ view large"
                      src="/icon-view.svg"
                      onClick={() => setPopupImage(basePictureUrl + coverUrl)}
                    />
                  </div>
                </div>
                <div className={styles.thumbnailmediainfo}>
                  <img style={{ width: "35px" }} title="ℹ️ from instagram" src="/instagram.svg" />
                  {usePostCover && <div className={styles.covertag}>{t(LanguageKey.cover)}</div>}
                </div>
              </div>
              <div className={styles.coverdivider} />

              <div className={styles.test}>
                <SortableContext
                  items={productMediaInfo.map((item) => item.index.toString())}
                  strategy={horizontalListSortingStrategy}>
                  {productMediaInfo.map((media, index) => (
                    <SortableItem
                      key={index}
                      media={media}
                      index={index}
                      onDelete={handleDeleteCustomeMedia}
                      onReplace={handleReplaceImage}
                      onToggleVisibility={handleSpanClick}
                      onSetCover={handleSetCover}
                    />
                  ))}
                </SortableContext>
              </div>
            </div>
          </DndContext>
        </div>

        {mediaSuggested.medias.length > 0 && (
          <div className="headerandinput">
            <div className="headerandinput">
              <div className="title" role="heading" aria-level={2}>
                {t(LanguageKey.product_SuggestedImages)}
              </div>
              <div className="explain">{t(LanguageKey.product_SuggestedImagesExplain)} </div>
            </div>
            <div
              className={styles.suggestedmedia}
              onMouseDown={(e) => {
                const slider = e.currentTarget;
                slider.classList.add(styles.active);
                const startX = e.pageX - slider.offsetLeft;
                const scrollLeft = slider.scrollLeft;

                const onMouseMove = (e: MouseEvent) => {
                  const x = e.pageX - slider.offsetLeft;
                  const walk = (x - startX) * 1; // Adjust scroll speed
                  slider.scrollLeft = scrollLeft - walk;
                };

                const onMouseUp = () => {
                  slider.classList.remove(styles.active);
                  window.removeEventListener("mousemove", onMouseMove);
                  window.removeEventListener("mouseup", onMouseUp);
                };

                window.addEventListener("mousemove", onMouseMove);
                window.addEventListener("mouseup", onMouseUp);
              }}>
              {mediaSuggested.medias.map((v, index) => (
                <div
                  key={v.key}
                  className={styles.thumbnailmediasuggested}
                  onClick={() => handleSuggestionClick(v.key, v.url)}>
                  <img className={styles.thumbnailmediapicture} title="ℹ️ media picture" src={basePictureUrl + v.url} />
                  <div className={styles.suggestedthumbnailsetting} title="ℹ️ select picture to add to product">
                    <img className={styles.thumbnailicon} title="ℹ️ photo type" src="/mediapicture.svg" />
                  </div>
                  {selectedSuggestions.includes(v.key) && (
                    <div className={styles.selectedMask}>
                      <img style={{ width: "35px" }} title="ℹ️ selected media picture " src="/tickff.svg" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={`${styles.uploadmedianew} ${remainingUploads === 0 ? styles.fadedUpload : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={handleUploadImage}
          title="Upload media"
          role="button"
          aria-label="Upload media - click or drag and drop"
          tabIndex={0}>
          <input
            onChange={handleImageChange}
            ref={inputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            aria-label="File input"
          />
          <input
            onChange={handleImageChange}
            ref={inputRefReplace}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
          />
          <svg width="50px" fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
            <path
              d="M8 .5h24A7.5 7.5 0 0 1 39.5 8v24a7.5 7.5 0 0 1-7.5 7.5H8A7.5 7.5 0 0 1 .5 32V8A7.5 7.5 0 0 1 8 .5Z"
              stroke="var(--color-gray60)"
            />
            <path
              d="M16.67 23.33 20 20m0 0 3.33 3.33M20 20v7.5m6.67-3.55a4.57 4.57 0 0 0-2.92-8.12.5.5 0 0 1-.45-.25 6.25 6.25 0 1 0-9.81 7.58"
              stroke="var(--text-h1)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            <span
              style={{
                color: "var(--color-dark-blue)",
                fontWeight: "var(--weight-700)",
              }}>
              {t(LanguageKey.product_clicktoupload)}
              <br></br>
              {t(LanguageKey.product_ordragdrop)}
            </span>
          </span>

          <span className="explain">PNG - JPG (max:20 MB)</span>
          <span className="explain">
            {t(LanguageKey.uploadsRemaining)}: <strong>{remainingUploads}</strong>
          </span>
        </div>
      </div>
    </>
  );
}
