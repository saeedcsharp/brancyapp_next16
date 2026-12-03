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
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { internalNotify, InternalResponseType, NotifType } from "brancy/components/notifications/notificationBox";
import { convertHeicToJpeg } from "brancy/helper/convertHeicToJPEG";
import { LanguageKey } from "brancy/i18n";
import styles from "./5-media.module.css";
import Compressor from "compressorjs";
import { UploadFile } from "brancy/helper/api";
import { useSession } from "next-auth/react";
import ProgressBar from "brancy/components/design/progressBar/progressBar";
import { MediaType } from "brancy/models/enums";
import { IMediaInstanceInfo, ISuggestedMedia } from "brancy/models/interfaces";
const basePictureUrl = getClientMediaBaseUrl();

const restrictToHorizontalAxis: Modifier = ({ transform }) => ({
  ...transform,
  y: 0,
});

// Only saved custom media (has id) or newly uploaded media can become the product cover.
function canBeCover(item: IMediaInstanceInfo): boolean {
  if (item.isUploading || item.isHidden) return false;
  if (item.uploadMedia) return true;
  return !!item.customMedia && !item.customMedia.isSuggested && item.customMedia.id > 0;
}

function getMediaSrc(item: IMediaInstanceInfo): string {
  if (item.uploadMedia) return item.uploadMedia.base64Url;
  if (item.childMedia) return basePictureUrl + item.childMedia.thumbnailMediaUrl;
  if (item.customMedia?.isSuggested) return basePictureUrl + item.customMedia.mediaUrl;
  return basePictureUrl + (item.customMedia?.thumbnailMediaUrl ?? "");
}

// Sortable item component
function SortableItem({
  item,
  index,
  onReplace,
  onDelete,
  onToggleVisibility,
  onDeleteSuggestion,
  onSetCover,
}: {
  item: IMediaInstanceInfo;
  index: number;
  onReplace: (index: number) => void;
  onDelete: (index: number) => void;
  onToggleVisibility: (index: number) => void;
  onDeleteSuggestion: (key: string) => void;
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

  const isUploading = item.isUploading;
  const progress = item.uploadProgress ?? 0;
  const pictureClass = `${styles.thumbnailmediapicture} ${item.isHidden ? "fadeDiv" : ""} ${item.isCover ? styles.coverselected : ""}`;

  return (
    <div ref={setNodeRef} style={style}>
      <div className={styles.thumbnailmedia}>
        {/* اگر در حال آپلود است: ProgressBar */}
        {isUploading ? (
          <div
            className={styles.thumbnailmediapicture}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "8px",
            }}>
            <span style={{ fontSize: "12px", marginBottom: "6px" }}>Uploading...</span>
            <ProgressBar width={progress} />
          </div>
        ) : (
          <>
            {item.childMedia && (
              <img
                className={pictureClass}
                role="button"
                title="ℹ️ media picture"
                src={basePictureUrl + item.childMedia.thumbnailMediaUrl}
              />
            )}
            {item.customMedia && !item.customMedia.isSuggested && (
              <img
                className={pictureClass}
                role="button"
                title="ℹ️ media picture"
                src={basePictureUrl + item.customMedia.thumbnailMediaUrl}
              />
            )}
            {item.customMedia && item.customMedia.isSuggested && (
              <img
                className={pictureClass}
                role="button"
                title="ℹ️ media picture"
                src={basePictureUrl + item.customMedia.mediaUrl}
              />
            )}
            {item.uploadMedia && (
              <img className={pictureClass} role="button" title="ℹ️ media picture" src={item.uploadMedia.base64Url} />
            )}
          </>
        )}

        {/* تنظیمات thumbnail */}
        <div className={styles.thumbnailmediasetting}>
          <div className={styles.thumbnailmediatop}>
            <img
              className={styles.thumbnailicon}
              title="ℹ️ photo type"
              src={item.mediaType === MediaType.Image ? "/mediapicture.svg" : "/mediavideo.svg"}
            />
            {canBeCover(item) && (
              <img
                className={`${styles.thumbnailiconstg} ${item.isCover ? styles.coverbtnactive : styles.coverbtn}`}
                onClick={() => onSetCover(item.index)}
                title={item.isCover ? "ℹ️ selected as cover" : "ℹ️ change cover"}
                src="/cover.svg"
              />
            )}
          </div>
          <div className={styles.thumbnailmediabtn}>
            {/* اگر در حال آپلود است، دکمه‌ها را نمایش نده */}
            {!isUploading && (
              <>
                {!item.uploadMedia && (
                  <img
                    className={styles.thumbnailiconstg}
                    title={item.isHidden ? "ℹ️ show" : "ℹ️ hide"}
                    src={item.isHidden ? "/hide.svg" : "/icon-view.svg"}
                    onClick={() => onToggleVisibility(item.index)}
                  />
                )}
                {item.uploadMedia && (
                  <>
                    <img
                      onClick={() => onReplace(item.index)}
                      className={styles.thumbnailiconstg}
                      title="ℹ️ replace"
                      src="/replacemedia.svg"
                    />
                    <img
                      className={styles.thumbnailiconstg}
                      onClick={() => onDelete(item.index)}
                      title="ℹ️ delete"
                      src="/deletemedia.svg"
                    />
                  </>
                )}
                {item.customMedia && item.customMedia.isSuggested && item.customMedia.key && (
                  <img
                    className={styles.thumbnailiconstg}
                    onClick={() => onDeleteSuggestion(item.customMedia!.key!)}
                    title="ℹ️ delete"
                    src="/deletemedia.svg"
                  />
                )}
              </>
            )}
          </div>
        </div>

        <div className={styles.thumbnailmediainfo}>
          <img
            className={styles.draghandle}
            style={{ width: "35px", opacity: isUploading ? 0.3 : 1 }}
            title="ℹ️ Drag to Move"
            src="/draginline.svg"
            {...(!isUploading ? { ...attributes, ...listeners } : {})}
          />
          <div
            className={`${styles.pictureorder} ${!item.isHidden ? styles.pictureorderfalse : ""}`}
            title={`ℹ️ show or hide ${index + 2}`}
            onClick={() => {
              if (item.uploadMedia || isUploading) return;
              onToggleVisibility(item.index);
            }}>
            {index + 2}
          </div>

          {item.isCover && <div className={styles.covertag}>{t(LanguageKey.cover)}</div>}
          {!isUploading && !item.isCover && (
            <img style={{ width: "35px" }} title="ℹ️ Recently Uploaded" src="/new.svg" />
          )}
        </div>
      </div>
    </div>
  );
}

export default function MediaInstance({
  coverUrl,
  postCoverUrl,
  initialUsePostCover,
  productMedia,
  upadteCteateFromMeida,
  toggleNext,
  suggestedMedias,
}: {
  coverUrl: string;
  postCoverUrl: string;
  initialUsePostCover: boolean;
  productMedia: IMediaInstanceInfo[];
  toggleNext: { toggle: boolean; isNext: boolean };
  suggestedMedias: ISuggestedMedia;
  upadteCteateFromMeida: (isNext: boolean, media: IMediaInstanceInfo[], usePostCover: boolean) => void;
}) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState<boolean>(true);
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputRefReplace = useRef<HTMLInputElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedSuggestions, setSelectedSuggestions] = useState<{ id: number | null; key: string }[]>(
    productMedia
      .filter((x) => x.customMedia && x.customMedia.isSuggested)
      .map((z) => ({ id: z.customMedia!.id, key: z.customMedia!.key! })),
  );
  const [productMediaInfo, setProductMediaInfo] = useState<IMediaInstanceInfo[]>(productMedia);
  const [popupImage, setPopupImage] = useState<string | null>(null);

  // Set up dnd-kit sensors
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

  function handleSpanClick(index: number) {
    const target = productMediaInfo.find((x) => x.index === index);
    if (target && !target.isHidden && target.isCover) setUsePostCover(true);
    setProductMediaInfo((prev) =>
      prev.map((x) =>
        x.index !== index ? x : { ...x, isHidden: !x.isHidden, isCover: !x.isHidden ? false : x.isCover },
      ),
    );
  }

  const [usePostCover, setUsePostCover] = useState<boolean>(initialUsePostCover);

  function handleSetCover(index: number) {
    const target = productMediaInfo.find((x) => x.index === index);
    // Deselecting the cover media falls back to the post thumbnail, so exactly one cover is always selected.
    setUsePostCover(!!target?.isCover);
    setProductMediaInfo((prev) => prev.map((x) => ({ ...x, isCover: x.index === index ? !x.isCover : false })));
  }

  function handleSetPostCover() {
    setUsePostCover(true);
    setProductMediaInfo((prev) => prev.map((x) => ({ ...x, isCover: false })));
  }

  const coverMedia = productMediaInfo.find((x) => x.isCover && canBeCover(x));
  const coverSrc = coverMedia ? getMediaSrc(coverMedia) : basePictureUrl + (usePostCover ? postCoverUrl : coverUrl);

  function ImagePopup({ imageSrc, onClose }: { imageSrc: string; onClose: () => void }) {
    return (
      <div className="dialogBg" onClick={onClose}>
        <div className={styles.popupContent}>
          <div className={styles.closebtn} onClick={onClose}>
            <img src="/close-box.svg" alt="close" title="close" />
          </div>
          <img src={imageSrc} alt="Popup Image" />
        </div>
      </div>
    );
  }

  async function compressAndUpload(file: File) {
    try {
      // Normalize empty MIME types (e.g. from iOS pickers) so Compressor accepts the image
      const normalizedFile =
        file.type.length > 0
          ? file
          : new File([file], file.name, { type: "image/jpeg", lastModified: file.lastModified });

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

      // اگر در حالت Replace هستیم:
      if (selectedIndex !== null) {
        // ابتدا آیتم انتخاب شده را isUploading کنیم و progress را صفر قرار دهیم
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

        const upload = await UploadFile(session, compressedFile, (progress) => {
          // آپدیت progress برای آیتم مورد نظر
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

        setProductMediaInfo((prev) =>
          prev.map((x) =>
            x.index !== selectedIndex
              ? x
              : {
                  ...x,
                  isUploading: false,
                  uploadMedia: {
                    ...(x.uploadMedia || {}),
                    base64Url: upload.showUrl,
                    mediaType: MediaType.Image,
                    thumbnailMediaUrl: upload.fileName,
                    index: x.index,
                  },
                },
          ),
        );
      } else {
        // حالت افزودن عکس جدید (در ابتدای لیست)

        // 1) آیتم موقت در حال آپلود را در ابتدا قرار بده
        const tempItem: IMediaInstanceInfo = {
          uploadMedia: null, // فعلاً خالی
          childMedia: null,
          customMedia: null,

          index: 0, // موقت، بعداً همه را رینامبر می‌کنیم
          isHidden: false,
          mediaType: MediaType.Image,
          isUploading: true,
          uploadProgress: 0,
        };

        setProductMediaInfo((prev) => {
          const newArray = [tempItem, ...prev];
          newArray.forEach((x, i) => (x.index = i));
          return [...newArray];
        });

        // 2) آپلود با progress
        const upload = await UploadFile(session, compressedFile, (progress) => {
          setProductMediaInfo((prev) => {
            const newArray = prev.map((x, i) =>
              i === 0
                ? {
                    ...x,
                    uploadProgress: progress,
                  }
                : x,
            );
            return newArray;
          });
        });

        if (!upload.fileName) {
          setProductMediaInfo((prev) => prev.filter((x) => !x.isUploading).map((x, i) => ({ ...x, index: i })));
          return;
        }

        // 3) بعد از پایان آپلود، آیتم اول را آپدیت کن
        setProductMediaInfo((prev) => {
          const newArray = prev.map((x, i) =>
            i === 0
              ? {
                  ...x,
                  isUploading: false,
                  uploadMedia: {
                    base64Url: upload.showUrl,
                    mediaType: MediaType.Image,
                    thumbnailMediaUrl: upload.fileName,
                    index: 0,
                  },
                }
              : x,
          );
          newArray.forEach((x, i) => (x.index = i));
          return [...newArray];
        });
      }
    } catch (error) {
      if (selectedIndex !== null) {
        setProductMediaInfo((prev) =>
          prev.map((x) => (x.index !== selectedIndex ? x : { ...x, isUploading: false, uploadProgress: 0 })),
        );
      } else {
        // اگر هنگام آپلود خطا شد بهتر است آیتم موقت را حذف کنیم
        setProductMediaInfo((prev) => prev.filter((x) => !x.isUploading).map((x, i) => ({ ...x, index: i })));
      }
    }
  }

  const processSelectedFile = async (selectedFile: File) => {
    let file: File;
    try {
      file = await convertHeicToJpeg(selectedFile);
    } catch {
      internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
      return;
    }
    if (file.type.startsWith("image/") || file.type.length === 0) {
      await compressAndUpload(file);
    } else {
      internalNotify(InternalResponseType.NotPermittedMediaType, NotifType.Warning);
    }
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const selectedFile = e.target.files?.[0];
    e.target.value = "";
    if (!selectedFile) return;
    await processSelectedFile(selectedFile);
  };

  const handleUploadImage = () => {
    const customCount = productMediaInfo.filter((x) => x.customMedia);
    const uploadMedia = productMediaInfo.filter((x) => x.uploadMedia);
    if (customCount.filter((x) => !x.customMedia?.key).length + uploadMedia.length >= 5) {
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

  function handleDeleteCustomeMedia(index: number) {
    const newArray = productMediaInfo.filter((x) => x.index !== index);
    for (let arr of newArray) {
      arr.index = newArray.indexOf(arr);
    }
    setProductMediaInfo(newArray);
  }

  function handleDeleteSuggestion(key: string) {
    setProductMediaInfo((prev) => prev.filter((x) => x.uploadMedia || (x.customMedia && x.customMedia.key !== key)));
    setSelectedSuggestions((prev) => prev.filter((x) => x.key !== key));
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const customCount = productMediaInfo.filter((x) => x.customMedia);
    const uploadMedia = productMediaInfo.filter((x) => x.uploadMedia);
    if (customCount.length + uploadMedia.length >= 5) {
      internalNotify(InternalResponseType.ExceedPermittedUploadMedia, NotifType.Warning);
      return;
    }
    const droppedFiles: File[] = Array.from(e.dataTransfer.files);
    const file = droppedFiles[0];
    if (file) {
      await processSelectedFile(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  // Handle DragEnd from dnd-kit
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setProductMediaInfo((items) => {
        const oldIndex = items.findIndex((item) => item.index.toString() === active.id);
        const newIndex = items.findIndex((item) => item.index.toString() === over.id);

        const newArray = arrayMove(items, oldIndex, newIndex);

        // Update indices after reordering
        for (let i = 0; i < newArray.length; i++) {
          newArray[i].index = i;
        }

        return newArray;
      });
    }
  };

  const handleSuggestionClick = (id: number, url: string, key: string) => {
    const isSelectedSuggest = productMediaInfo.some((x) => x.customMedia?.id === id);
    if (isSelectedSuggest) return;
    const isAlreadySelected = productMediaInfo.some((item) => item.customMedia && item.customMedia.key === key);
    if (isAlreadySelected) {
      setProductMediaInfo((prev) => prev.filter((x) => x.uploadMedia || (x.customMedia && x.customMedia.key !== key)));
      setSelectedSuggestions((prev) => prev.filter((x) => x.key !== key));
    } else {
      const newMediaItem: IMediaInstanceInfo = {
        uploadMedia: null,
        childMedia: null,
        customMedia: {
          createdTime: Date.now(),
          index: productMediaInfo.length,
          id: 0,
          isHidden: false,
          isSuggested: true,
          mediaType: MediaType.Image,
          mediaUrl: url,
          productId: 0,
          thumbnailMediaUrl: "",
          key: key,
        },
        index: productMediaInfo.length,
        isHidden: false,
        mediaType: MediaType.Image,
      };
      setProductMediaInfo([...productMediaInfo, newMediaItem]);
      setSelectedSuggestions((prev) => [...prev, { id: null, key: key }]);
    }
  };

  useEffect(() => {
    if (loading) {
      setLoading(false);
      return;
    }
    upadteCteateFromMeida(toggleNext.isNext, productMediaInfo, usePostCover);
  }, [toggleNext]);

  return (
    <>
      <div className={styles.Media}>
        {popupImage && <ImagePopup imageSrc={popupImage} onClose={() => setPopupImage(null)} />}
        <div className="headerandinput">
          <div className="title">{t(LanguageKey.product_mediatitle)}</div>

          {/* dnd-kit implementation */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToHorizontalAxis]}
            onDragEnd={handleDragEnd}>
            <div className={styles.medialist}>
              <div className={styles.thumbnailmedia}>
                <img className={styles.thumbnailmediapicture} title="ℹ️ media picture" src={coverSrc} />
                <div className={styles.thumbnailmediasetting}>
                  <img className={styles.thumbnailicon} title="ℹ️ photo type" src="/mediavideo.svg" />
                </div>
                <div className={styles.thumbnailmediainfo}>
                  <div className={styles.pictureorderfalse} title="ℹ️ pictures cover photo">
                    {t(LanguageKey.cover)}
                  </div>
                  <img
                    style={{ width: "35px" }}
                    title={coverMedia ? "ℹ️ changed cover" : "ℹ️ current cover"}
                    src={coverMedia ? "/new.svg" : "/instagram.svg"}
                  />
                </div>
              </div>

              <div className={styles.thumbnailmedia}>
                <img
                  className={`${styles.thumbnailmediapicture} ${usePostCover ? styles.coverselected : ""}`}
                  title="ℹ️ instagram post picture"
                  src={basePictureUrl + postCoverUrl}
                />
                <div className={styles.thumbnailmediasetting}>
                  <div className={styles.thumbnailmediatop}>
                    <img className={styles.thumbnailicon} title="ℹ️ photo type" src="/mediapicture.svg" />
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
                      onClick={() => setPopupImage(basePictureUrl + postCoverUrl)}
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
                  items={productMediaInfo.map((_, i) => i.toString())}
                  strategy={horizontalListSortingStrategy}>
                  {productMediaInfo.map((item, index) => (
                    <SortableItem
                      key={index}
                      item={item}
                      index={index}
                      onReplace={handleReplaceImage}
                      onDelete={handleDeleteCustomeMedia}
                      onToggleVisibility={handleSpanClick}
                      onDeleteSuggestion={handleDeleteSuggestion}
                      onSetCover={handleSetCover}
                    />
                  ))}
                </SortableContext>
              </div>
            </div>
          </DndContext>
        </div>

        {suggestedMedias.medias.length > 0 && (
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
              {suggestedMedias.medias.map((v) => (
                <div
                  key={v.key}
                  className={styles.thumbnailmediasuggested}
                  onClick={() => handleSuggestionClick(v.mediaId!, v.url, v.key)}>
                  <img className={styles.thumbnailmediapicture} title="ℹ️ media picture" src={basePictureUrl + v.url} />
                  <div className={styles.suggestedthumbnailsetting} title="ℹ️ select picture to add to product">
                    <img className={styles.thumbnailicon} title="ℹ️ photo type" src="/mediapicture.svg" />
                  </div>
                  {selectedSuggestions.find((x) => (x.id && x.id === v.mediaId) || x.key === v.key) && (
                    <div className={styles.selectedMask}>
                      <img style={{ width: "35px" }} title="ℹ️ selected media picture " src="/tickff.svg" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <input
          onChange={handleImageChange}
          ref={inputRefReplace}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
        />
        <div
          className={styles.uploadmedia}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={handleUploadImage}
          title="ℹ️ upload media">
          <input onChange={handleImageChange} ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} />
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
            <span style={{ color: "var(--color-dark-blue)", fontWeight: "700" }}>
              {t(LanguageKey.product_clicktoupload)}{" "}
            </span>
            <span>{t(LanguageKey.product_ordragdrop)}</span>
          </span>
          <span>PNG - JPG (max:20 MB)</span>
        </div>
      </div>
    </>
  );
}
