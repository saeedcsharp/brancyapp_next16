import InputBox from "brancy/components/design/inputBox/inputBox";
import SwitchButton from "brancy/components/design/switchButton/switchButton";
import TextArea from "brancy/components/design/textArea/textArea";
import { internalNotify, InternalResponseType, NotifType } from "brancy/components/notifications/notificationBox";
import MediaCreator, { getUniqueModels } from "brancy/components/ai/mediaCreator";
import { UploadFile } from "brancy/helper/api";
import { CharacterType, InputType } from "brancy/models/enums";
import { IGetImageUsageRequest, IMediaCreator, PendingMediaType } from "brancy/models/interfaces";
import { useSession } from "next-auth/react";
import { ChangeEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styles from "./CharacterSheet.module.css";
import creatorStyles from "./mediaCreator.module.css";

type IdentityType = "human" | "product" | "animal";
type CharacterSheetMode = "auto" | "advanced";
type SectionKey = "type" | "settings";

interface ReferenceItem {
  id: string;
  name: string;
  url: string;
  slotId: string;
  slotLabel: string;
  // null while the upload is in progress
  fileName: string | null;
}

interface ReferenceSlot {
  id: string;
  label: string;
  description: string;
}

interface CharacterSheetProps {
  creators: IMediaCreator[];
  onCreateMedia: (request: IGetImageUsageRequest, count: number) => Promise<boolean>;
  createMediaLoading: boolean;
  modelSelection: { creatorKey: string; modelName: string };
  onModelSelectionChange: (selection: { creatorKey: string; modelName: string }) => void;
  onOpenModelList: () => void;
  setActiveTab?: (tab: PendingMediaType) => void;
}

const CHARACTER_SHEET_DRAFT_KEY = "character-sheet-local-draft-v2";
const DEFAULT_OPEN_SECTIONS: SectionKey[] = ["type", "settings"];
const SECTION_KEYS: SectionKey[] = ["type", "settings"];
const CHARACTER_TYPE_BY_IDENTITY: Record<IdentityType, CharacterType> = {
  human: CharacterType.Human,
  product: CharacterType.Product,
  animal: CharacterType.Animal,
};
const IDENTITY_TYPES: Array<{ id: IdentityType; label: string; description: string }> = [
  { id: "product", label: "Product", description: "Products, packaging, materials, and branding" },
  { id: "human", label: "Human", description: "People, characters, faces, clothing, and poses" },
  { id: "animal", label: "Animal", description: "Animals, anatomy, fur, and markings" },
];
const REFERENCE_SLOTS: Record<IdentityType, ReferenceSlot[]> = {
  human: [
    { id: "face", label: "Face", description: "Clear front and 3/4 face references with visible features." },
    { id: "full-body", label: "Full body", description: "Head-to-toe view for proportions and silhouette." },
    { id: "style", label: "Style and clothing", description: "Outfit, styling, colors, and clothing details." },
    { id: "hair", label: "Hair and makeup", description: "Hair shape, color, texture, and makeup details." },
    { id: "body", label: "Body and proportions", description: "Clear body shape, posture, and proportion references." },
    { id: "accessories", label: "Accessories", description: "Glasses, jewelry, bags, shoes, or signature items." },
    { id: "details", label: "Distinctive details", description: "Scars, tattoos, marks, or other identity details." },
  ],
  product: [
    { id: "front", label: "Front view", description: "Primary product view with the full silhouette visible." },
    { id: "back-sides", label: "Back and sides", description: "Back, side, and construction details." },
    { id: "logo-branding", label: "Brand and logo", description: "Logo, brand mark, typography, and placement." },
    { id: "packaging", label: "Packaging", description: "Packaging shape, labels, and printed details." },
    {
      id: "material",
      label: "Material and surface",
      description: "Texture, finish, reflectivity, and material response.",
    },
    {
      id: "scale",
      label: "Scale and dimensions",
      description: "Product scale beside a hand, person, or known object.",
    },
    {
      id: "details",
      label: "Product details",
      description: "Buttons, ports, seams, caps, and distinctive components.",
    },
    { id: "components", label: "Components", description: "Separate parts, attachments, and construction details." },
    {
      id: "distinctive-details",
      label: "Distinctive details",
      description: "Any feature that must remain recognizable.",
    },
  ],
  animal: [
    { id: "face", label: "Face and eyes", description: "Clear face, eyes, muzzle, and expression references." },
    { id: "full-body", label: "Full body", description: "Head-to-tail view for anatomy and proportions." },
    { id: "fur-markings", label: "Fur and markings", description: "Fur texture, colors, patterns, and markings." },
    { id: "profile", label: "Profile and ears", description: "Profile, ears, tail, and species-defining shape." },
    { id: "pose", label: "Pose and movement", description: "Natural standing, sitting, or movement references." },
    { id: "accessories", label: "Accessories", description: "Collar, tags, clothing, or identification details." },
  ],
};
const TYPE_PROMPTS: Record<IdentityType, string> = {
  human:
    "Create a consistent human character sheet with stable facial features, body proportions, clothing, expressions, and poses across every view.",
  product:
    "Create a consistent product identity sheet with accurate shape, scale, dimensions, materials, texture, colors, components, and distinctive details across every view. Preserve branding, packaging, and user-defined identity rules where applicable.",
  animal:
    "Create a consistent animal identity sheet with stable species, anatomy, fur, markings, colors, and distinctive features across every view.",
};

function TypeIcon({ type }: { type: IdentityType }) {
  const commonProps = {
    width: 30,
    height: 30,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (type === "human")
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="7" r="4" />
        <path d="M4.5 21c.5-5 3-7.5 7.5-7.5s7 2.5 7.5 7.5" />
      </svg>
    );
  if (type === "product")
    return (
      <svg {...commonProps}>
        <path d="m4 7 8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10" />
      </svg>
    );
  return (
    <svg {...commonProps}>
      <circle cx="12" cy="13" r="5" />
      <circle cx="6" cy="6" r="2" />
      <circle cx="11" cy="4" r="2" />
      <circle cx="16" cy="5" r="2" />
      <circle cx="19" cy="9" r="2" />
    </svg>
  );
}

function AccordionSection({
  sectionKey,
  sectionNumber,
  title,
  description,
  openSections,
  onToggle,
  children,
}: {
  sectionKey: SectionKey;
  sectionNumber?: string;
  title: string;
  description?: string;
  openSections: Set<SectionKey>;
  onToggle: (key: SectionKey) => void;
  children: ReactNode;
}) {
  const isOpen = openSections.has(sectionKey);
  return (
    <section className={`headerandinput ${styles.accordionSection}`}>
      <button type="button" className="headerparent" aria-expanded={isOpen} onClick={() => onToggle(sectionKey)}>
        <span className="title2">
          {sectionNumber && <span dir="ltr">{sectionNumber}</span>} {title}
        </span>
        <svg
          className={`${creatorStyles.foldingicon} ${styles.accordionIcon}`}
          width="21"
          height="21"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
          style={{ transform: `rotate(${isOpen ? -90 : 90}deg)` }}>
          <path stroke="var(--text-h2)" d="M11 21a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" opacity=".5" />
          <path
            fill="var(--text-h1)"
            d="M10 14.6q-.4 0-.6-.2a1 1 0 0 1 0-1l2.1-2.2.2-.4-.2-.4-2.1-2.1a1 1 0 0 1 0-1q.5-.5 1 0l2.1 2q.6.8.6 1.5 0 .8-.6 1.5l-2 2.1z"
          />
        </svg>
      </button>
      {description && <small className={styles.accordionDescription}>{description}</small>}
      {isOpen && <div className={styles.accordionBody}>{children}</div>}
    </section>
  );
}

export default function CharacterSheet({
  creators,
  onCreateMedia,
  createMediaLoading,
  modelSelection,
  onModelSelectionChange,
  onOpenModelList,
  setActiveTab,
}: CharacterSheetProps) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [identityType, setIdentityType] = useState<IdentityType>("human");
  const [characterSheetMode, setCharacterSheetMode] = useState<CharacterSheetMode>("auto");
  const [identityName, setIdentityName] = useState("");
  const [description, setDescription] = useState("");
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [openSections, setOpenSections] = useState<Set<SectionKey>>(new Set(DEFAULT_OPEN_SECTIONS));
  const [promptToUse, setPromptToUse] = useState<{ key: string; text: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const referenceUrlsRef = useRef(new Set<string>());
  const referenceIdRef = useRef(0);
  const draftLoadedRef = useRef(false);

  useEffect(
    () => () => {
      referenceUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      referenceUrlsRef.current.clear();
    },
    [],
  );

  const availableCreators = useMemo(
    () =>
      creators
        .map((item) => ({ ...item, inputModels: getUniqueModels(item.inputModels) }))
        .filter((item) => item.inputModels.length > 0),
    [creators],
  );
  const creator = availableCreators.find((item) => item.key === modelSelection.creatorKey) ?? availableCreators[0];
  const model = creator?.inputModels.find((item) => item.name === modelSelection.modelName) ?? creator?.inputModels[0];
  const referenceInput = model?.inputModelTypes.find((input) => Number(input.inputType) === InputType.ImageArray);
  const maxReferences = referenceInput ? referenceInput.maxArrayLength || 1 : 0;
  const referenceAccept =
    referenceInput?.fileTypes
      ?.map((type) => type.trim())
      .filter(Boolean)
      .map((type) => (type.startsWith(".") ? type : `.${type}`))
      .join(",") || "image/*";
  const isUploading = uploadProgress !== null;
  const canAddReference = !!referenceInput && !!session && !isUploading && references.length < maxReferences;
  const selectedType = IDENTITY_TYPES.find((item) => item.id === identityType) ?? IDENTITY_TYPES[0];
  const referenceSlots = REFERENCE_SLOTS[identityType];

  useEffect(() => {
    try {
      const rawDraft = localStorage.getItem(CHARACTER_SHEET_DRAFT_KEY);
      if (!rawDraft) return;
      const draft = JSON.parse(rawDraft) as {
        identityType?: IdentityType | "object" | "custom";
        characterSheetMode?: CharacterSheetMode;
        identityName?: string;
        description?: string;
        openSections?: SectionKey[];
      };
      if (draft.identityType === "object" || draft.identityType === "custom") {
        setIdentityType("product");
      } else if (draft.identityType && IDENTITY_TYPES.some((option) => option.id === draft.identityType)) {
        setIdentityType(draft.identityType);
      }
      if (draft.characterSheetMode === "auto" || draft.characterSheetMode === "advanced") {
        setCharacterSheetMode(draft.characterSheetMode);
      }
      if (typeof draft.identityName === "string") setIdentityName(draft.identityName);
      if (typeof draft.description === "string") setDescription(draft.description);
      if (Array.isArray(draft.openSections)) {
        setOpenSections(new Set(draft.openSections.filter((key) => SECTION_KEYS.includes(key))));
      }
    } catch {
      localStorage.removeItem(CHARACTER_SHEET_DRAFT_KEY);
    } finally {
      draftLoadedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!draftLoadedRef.current) return;
    try {
      localStorage.setItem(
        CHARACTER_SHEET_DRAFT_KEY,
        JSON.stringify({
          identityType,
          characterSheetMode,
          identityName,
          description,
          openSections: Array.from(openSections),
        }),
      );
    } catch {
      // Storage can fail in privacy mode or on quota errors; keep state in memory only.
    }
  }, [characterSheetMode, description, identityName, identityType, openSections]);

  // MediaCreator clears its prompt on model change, so the type template is re-applied per model.
  useEffect(() => {
    if (!creator || !model) return;
    setPromptToUse({ key: `${identityType}-${creator.key}-${model.name}`, text: TYPE_PROMPTS[identityType] });
  }, [creator?.key, identityType, model?.name]);

  const externalMediaValues = useMemo(
    () =>
      referenceInput
        ? {
            [referenceInput.key]: references
              .map((reference) => reference.fileName)
              .filter((fileName): fileName is string => !!fileName)
              .slice(0, maxReferences),
          }
        : undefined,
    [maxReferences, referenceInput, references],
  );
  const requestExtras = useMemo(
    () => ({
      characterType: CHARACTER_TYPE_BY_IDENTITY[identityType],
      characterName: identityName.trim() || null,
      characterDescription: description.trim() || null,
    }),
    [description, identityName, identityType],
  );

  const toggleSection = (sectionKey: SectionKey) =>
    setOpenSections((current) => {
      const next = new Set(current);
      if (next.has(sectionKey)) next.delete(sectionKey);
      else next.add(sectionKey);
      return next;
    });

  const removeReference = (reference: ReferenceItem) => {
    URL.revokeObjectURL(reference.url);
    referenceUrlsRef.current.delete(reference.url);
    setReferences((current) => current.filter((item) => item.id !== reference.id));
  };

  const handleReferenceFiles = async (
    event: ChangeEvent<HTMLInputElement>,
    slotId = "general",
    slotLabel = "General reference",
  ) => {
    const requestedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    const capacity = Math.max(0, maxReferences - references.length);
    if (requestedFiles.length > capacity) {
      internalNotify(InternalResponseType.ExceedPermittedUploadMedia, NotifType.Warning);
    }
    const selectedFiles = requestedFiles.slice(0, capacity);
    if (!session || !selectedFiles.length) return;
    const pending = selectedFiles.map((file) => {
      const url = URL.createObjectURL(file);
      referenceUrlsRef.current.add(url);
      referenceIdRef.current += 1;
      const reference: ReferenceItem = {
        id: `reference-${referenceIdRef.current}`,
        name: file.name,
        url,
        slotId,
        slotLabel,
        fileName: null,
      };
      return { file, reference };
    });
    setReferences((current) => [...current, ...pending.map((item) => item.reference)]);
    for (const { file, reference } of pending) {
      setUploadProgress(0);
      let fileName = "";
      try {
        fileName = (await UploadFile(session, file, setUploadProgress)).fileName;
      } catch {
        fileName = "";
      }
      if (fileName) {
        setReferences((current) => current.map((item) => (item.id === reference.id ? { ...item, fileName } : item)));
      } else {
        removeReference(reference);
      }
    }
    setUploadProgress(null);
  };

  const renderAddReferenceButton = (label: string, slotId?: string, slotLabel?: string) => (
    <label
      className={`${creatorStyles.uploadBox} ${styles.referenceUpload} ${!canAddReference ? styles.referenceUploadDisabled : ""}`}>
      <img src="/icon-plus2.svg" width="40" alt="" />
      <span className={creatorStyles.hint}>
        ({references.length} / {maxReferences})
      </span>
      {isUploading && (
        <span className={creatorStyles.uploadProgress}>
          <span style={{ width: `${uploadProgress}%` }} />
        </span>
      )}
      <input
        className={creatorStyles.visuallyHidden}
        type="file"
        accept={referenceAccept}
        multiple={maxReferences > 1}
        onChange={(event) => void handleReferenceFiles(event, slotId, slotLabel)}
        disabled={!canAddReference}
        aria-label={slotLabel ? `${label}: ${t(slotLabel)}` : label}
      />
    </label>
  );

  const renderReferencePreviews = (items: ReferenceItem[]) =>
    items.map((reference) => (
      <div
        className={`${creatorStyles.fileItem} ${reference.fileName ? "" : "fadeDiv"}`}
        key={reference.id}
        title={`${t(reference.slotLabel)}: ${reference.name}`}>
        <img className={creatorStyles.mediaPreview} src={reference.url} alt={reference.name} />
        <button
          type="button"
          className={`${creatorStyles.deleteHashtag} ${styles.referenceRemove}`}
          onClick={() => removeReference(reference)}
          disabled={!reference.fileName}
          aria-label={t("Remove reference")}>
          <img src="/deleteHashtag.svg" alt="" />
        </button>
      </div>
    ));
  const renderPromptSection = (content: ReactNode) => (
    <div className="headerandinput">
      <label className="headerandinput">
        <span className="headertext">{t("Identity name")}</span>
        <InputBox
          value={identityName}
          handleInputChange={(event) => setIdentityName(event.target.value)}
          placeholder={t("Example: Alex or Brancy Phone")}
          clearable={false}
          ariaLabel={t("Identity name")}
          aria-required
        />
      </label>
      <label className="headerandinput">
        <span className="headertext">{t("Identity description")}</span>
        <TextArea
          className="textArea"
          minRows={2}
          maxRows={5}
          autoResize
          value={description}
          placeholder={t("Describe the subject and the traits that must remain recognizable.")}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      {content}
    </div>
  );
  const subjectTypeContent = (
    <>
      <AccordionSection
        sectionKey="type"
        title={t("Choose the subject type")}
        openSections={openSections}
        onToggle={toggleSection}>
        <div className={styles.typeGrid} role="radiogroup" aria-label={t("Identity type")}>
          {IDENTITY_TYPES.map((option) => (
            <button
              type="button"
              className={`${styles.typeButton} ${identityType === option.id ? styles.typeButtonActive : ""}`}
              key={option.id}
              role="radio"
              aria-checked={identityType === option.id}
              onClick={() => setIdentityType(option.id)}>
              <span className={styles.typeIcon}>
                <TypeIcon type={option.id} />
              </span>
              <span className={styles.typeText}>
                <strong>{t(option.label)}</strong>
                <small>{t(option.description)}</small>
              </span>
            </button>
          ))}
        </div>

        <div className={styles.modeControl}>
          <div className={styles.modeCopy}>
            <strong>{t("Reference mode")}</strong>
            <small>{t("Advanced groups reference images into type-specific slots.")}</small>
          </div>
          <div className={styles.modeSwitch}>
            <span>{t("Auto")}</span>
            <SwitchButton
              name="character-sheet-mode"
              checked={characterSheetMode === "advanced"}
              handleToggle={(event) => setCharacterSheetMode(event.target.checked ? "advanced" : "auto")}
              role="switch"
              aria-label={t("Reference mode")}
            />
            <span>{t("Advanced")}</span>
          </div>
        </div>
      </AccordionSection>
    </>
  );

  const referenceSettings = referenceInput && (
    <div className="headerandinput">
      <div className="headertext">{t("Add reference images")}</div>
      {characterSheetMode === "advanced" && (
        <div className={styles.referenceSlotGrid}>
          {referenceSlots.map((slot) => (
            <article className={styles.referenceSlot} key={slot.id}>
              <div className={styles.referenceSlotHeader}>
                <div>
                  <strong>{t(slot.label)}</strong>
                  <small>{t(slot.description)}</small>
                </div>
                <span>{references.filter((reference) => reference.slotId === slot.id).length}</span>
              </div>
              <div className={creatorStyles.fileContainer}>
                {renderAddReferenceButton(t("Add reference"), slot.id, slot.label)}
                {renderReferencePreviews(references.filter((reference) => reference.slotId === slot.id))}
              </div>
            </article>
          ))}
        </div>
      )}
      <div className={creatorStyles.fileContainer}>
        {renderAddReferenceButton(t(characterSheetMode === "advanced" ? "Add other references" : "Add images"))}
        {renderReferencePreviews(
          characterSheetMode === "advanced"
            ? references.filter((reference) => !referenceSlots.some((slot) => slot.id === reference.slotId))
            : references,
        )}
      </div>
      {references.length > maxReferences && (
        <p className={styles.selectionHint}>
          {t("Only the first references are sent")}: {maxReferences}
        </p>
      )}
    </div>
  );

  const renderSettingsSection = (content: ReactNode) => (
    <AccordionSection
      sectionKey="settings"
      title={t("sidebar_Setting")}
      openSections={openSections}
      onToggle={toggleSection}>
      {content}
    </AccordionSection>
  );

  return (
    <MediaCreator
      creators={creators}
      onCreateMedia={onCreateMedia}
      createMediaLoading={createMediaLoading}
      setActiveTab={setActiveTab ?? (() => undefined)}
      activeTab="createcharactersheet"
      modelSelection={modelSelection}
      onModelSelectionChange={onModelSelectionChange}
      onOpenModelList={onOpenModelList}
      promptToUse={promptToUse}
      hideMediaTabs={!setActiveTab}
      afterPromptContent={subjectTypeContent}
      settingsContent={referenceSettings}
      externalMediaValues={externalMediaValues}
      requestExtras={requestExtras}
      extraFieldsAreValid={identityName.trim().length > 0}
      renderPromptSection={renderPromptSection}
      renderSettingsSection={renderSettingsSection}
    />
  );
}
