import RingLoader from "brancy/components/design/loader/ringLoder";
import RadioButton from "brancy/components/design/radioButton/radioButton";
import ToggleCheckBoxButton from "brancy/components/design/switchButton/switchButton";
import {
  internalNotify,
  InternalResponseType,
  NotifType,
  notify,
  ResponseType,
} from "brancy/components/notifications/notificationBox";
import Loading from "brancy/components/notOk/loading";
import NotAllowedCard from "brancy/components/notOk/notAllowedCard";
import { MethodType } from "brancy/helper/api";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { RoleAccess } from "brancy/helper/loadingStatus";
import { LanguageKey } from "brancy/i18n";
import { useSession } from "next-auth/react";
import { ChangeEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import styles from "./general.module.css";
import { PartnerRole } from "brancy/models/enums";
import { IAiModels, IGetAiModel, IGeneralAiModels } from "brancy/models/interfaces";
import Tooltip from "brancy/components/design/tooltip/tooltip";

type AiModel = IAiModels["texModels"][number];

function getModelDisplayParts(name: string): { provider: string | null; modelName: string } {
  const separatorIndex = name.indexOf("/");
  if (separatorIndex < 0) return { provider: null, modelName: name };

  const provider = name.slice(0, separatorIndex).trim();
  const modelName = name
    .slice(separatorIndex + 1)
    .trim()
    .replace("-", " ")
    .replace(/^gpt(?= )/i, "GPT");

  return { provider: provider || null, modelName };
}

function getModelRateClass(value: number, rates: number[]): "IDred" | "IDgreen" | "IDyellow" {
  const finiteRates = rates.filter(Number.isFinite);
  if (!Number.isFinite(value) || finiteRates.length === 0) return "IDyellow";

  const min = Math.min(...finiteRates);
  const max = Math.max(...finiteRates);
  if (max === min) return "IDyellow";

  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  if (ratio >= 2 / 4) return "IDred";
  if (ratio >= 1 / 5) return "IDyellow";
  return "IDgreen";
}

function AiModels() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const [isHidden, setIsHidden] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [aiModels, setAiModels] = useState<IAiModels>({
    texModels: [],
    voiceModels: [],
  });

  const [selectedTextModel, setSelectedTextModel] = useState<number>(0);
  const [selectedVoiceModel, setSelectedVoiceModel] = useState<number>(0);
  const [isDirectVoiceSupport, setIsDirectVoiceSupport] = useState(false);

  const handleCircleClick = () => {
    setIsHidden((prev) => !prev);
  };

  async function fetchAiModels() {
    try {
      setIsLoading(true);
      const [modelsRes, currentRes] = await Promise.all([
        clientFetchApi<boolean, IAiModels>("/api/ai/getAllAiModels", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
        clientFetchApi<boolean, IGetAiModel>("/api/ai/getAiModels", {
          methodType: MethodType.get,
          session: session,
          data: null,
          queries: undefined,
          onUploadProgress: undefined,
        }),
      ]);

      if (modelsRes.succeeded) {
        const raw = modelsRes.value as any;
        const findKey = (obj: any, key: string) => {
          if (!obj) return undefined;
          const lower = key.toLowerCase();
          const found = Object.keys(obj).find((k) => k.toLowerCase() === lower);
          return found ? obj[found] : undefined;
        };
        setAiModels({
          texModels: findKey(raw, "texModels") ?? findKey(raw, "textModels") ?? [],
          voiceModels: findKey(raw, "voiceModels") ?? [],
        });
      } else {
        notify(modelsRes.info.responseType, NotifType.Warning);
      }

      if (currentRes.succeeded) {
        setSelectedTextModel(currentRes.value.aiTextModel);
        setSelectedVoiceModel(currentRes.value.aiVoice2TextModel);
        setIsDirectVoiceSupport(currentRes.value.isDirectVoiceSupport);
      }
    } catch {
      notify(ResponseType.Unexpected, NotifType.Error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      const body: IGeneralAiModels = {
        aiTextModel: selectedTextModel,
        aiVoice2TextModel: selectedVoiceModel,
        isDirectVoiceSupport: isDirectVoiceSupport,
      };
      const res = await clientFetchApi<IGeneralAiModels, boolean>("/api/ai/updateModel", {
        methodType: MethodType.post,
        session: session,
        data: body,
        queries: undefined,
        onUploadProgress: undefined,
      });
      if (!res.succeeded) {
        notify(res.info.responseType, NotifType.Warning);
      } else {
        internalNotify(InternalResponseType.Ok, NotifType.Success);
      }
    } catch {
      notify(ResponseType.Unexpected, NotifType.Error);
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    if (!session) return;
    if (!RoleAccess(session, PartnerRole.Automatics)) {
      setIsLoading(false);
      return;
    }
    fetchAiModels();
  }, [session]);

  const renderModelTable = (
    models: IAiModels["texModels"],
    selectedModel: number,
    modelType: "text" | "voice",
    onSelect: (id: number) => void,
    ariaLabel: string,
  ) => {
    const rates = models.flatMap((model) => [model.input, model.output]);
    const modelGroups = new Map<
      string,
      { provider: string | null; models: Array<{ model: AiModel; modelName: string }> }
    >();

    models.forEach((model) => {
      const { provider, modelName } = getModelDisplayParts(model.name);
      const groupKey = provider ? `provider:${provider.toLowerCase()}` : `model:${model.id}`;
      const group = modelGroups.get(groupKey) ?? { provider, models: [] };
      group.models.push({ model, modelName });
      modelGroups.set(groupKey, group);
    });

    return (
      <div className={`translate ${styles.modelTableContainer}`} role="radiogroup" aria-label={ariaLabel}>
        <table className={styles.modelTable}>
          <thead>
            <tr>
              <th scope="col" className="headerparent">
                {t(LanguageKey.SettingGeneralAiModelsName)}{" "}
                <Tooltip
                  tooltipValue={t(LanguageKey.SettingGeneralAiModelsIntroExplain)}
                  position="bottom"
                  triggerType="attention"
                  onClick>
                  {" "}
                </Tooltip>
              </th>
              <th scope="col">{t(LanguageKey.AIFlow_input)}</th>
              <th scope="col">{t(LanguageKey.AIFlow_output)}</th>
            </tr>
          </thead>
          {Array.from(modelGroups.entries()).map(([groupKey, group]) => (
            <tbody key={groupKey}>
              {group.provider && (
                <tr>
                  <th className={styles.modelProviderHeader} scope="rowgroup" colSpan={3}>
                    {group.provider}
                  </th>
                </tr>
              )}
              {group.models.map(({ model, modelName }) => (
                <tr key={model.id}>
                  <td className={styles.modelNameCell}>
                    <RadioButton
                      className={styles.modelRadio}
                      name={`${modelType}Model_${model.id}`}
                      id={`${modelType}Model_${model.id}`}
                      checked={selectedModel === model.id}
                      handleOptionChanged={() => onSelect(model.id)}
                      textlabel={modelName}
                      title={modelName}
                    />
                  </td>
                  <td className={styles.modelRateCell}>
                    <span className={`${getModelRateClass(model.input, rates)} ${styles.modelRateValue}`}>
                      ×{model.input}
                    </span>
                  </td>
                  <td className={styles.modelRateCell}>
                    <span className={`${getModelRateClass(model.output, rates)} ${styles.modelRateValue}`}>
                      ×{model.output}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    );
  };

  return (
    <div
      className="tooBigCard"
      style={{ gridRowEnd: isHidden ? "span 10" : "span 82" }}
      role="region"
      aria-label="AI Models">
      <div
        className="headerChild"
        title="↕ Resize the Card"
        onClick={handleCircleClick}
        role="button"
        aria-expanded={!isHidden}
        aria-label="Toggle AI Models visibility"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleCircleClick();
          }
        }}>
        <div className="circle" aria-hidden="true"></div>
        <div className="Title" role="heading" aria-level={2}>
          {t(LanguageKey.SettingGeneralAiModelsTitle)}
        </div>
      </div>

      <div className={`${styles.all} ${isHidden ? "" : styles.show}`} aria-hidden={isHidden}>
        {isLoading && <Loading />}
        {!isLoading && RoleAccess(session, PartnerRole.Automatics) && (
          <>
            <div className={styles.content} role="group">
              <div className="explain" role="description" aria-level={3}>
                {t(LanguageKey.SettingGeneralAiModelsIntro)}
              </div>
              {/* Text Models */}
              <div className="headerandinput">
                <div className="headerandinput">
                  <div className="title2" role="heading" aria-level={3}>
                    {t(LanguageKey.SettingGeneralAiModelsTextModels)}
                    <Tooltip
                      tooltipValue={t(LanguageKey.SettingGeneralAiModelsTextModelsDescription)}
                      position="bottom"
                      triggerType="tooltip"
                      onClick>
                      {" "}
                    </Tooltip>
                  </div>
                </div>
                {renderModelTable(
                  aiModels.texModels,
                  selectedTextModel,
                  "text",
                  setSelectedTextModel,
                  t(LanguageKey.SettingGeneralAiModelsTextModels),
                )}
              </div>

              {/* Voice Models */}
              <div className="headerandinput">
                <div className="headerandinput">
                  <div className="title2" role="heading" aria-level={3}>
                    {t(LanguageKey.SettingGeneralAiModelsVoiceModels)}
                    <Tooltip
                      tooltipValue={t(LanguageKey.SettingGeneralAiModelsVoiceModelsDescription)}
                      position="bottom"
                      triggerType="tooltip"
                      onClick>
                      {" "}
                    </Tooltip>
                  </div>
                </div>

                {renderModelTable(
                  aiModels.voiceModels,
                  selectedVoiceModel,
                  "voice",
                  setSelectedVoiceModel,
                  t(LanguageKey.SettingGeneralAiModelsVoiceModels),
                )}
              </div>

              {/* Direct Voice Support toggle */}
              <div className="headerandinput">
                <div className="headerparent">
                  <div className="title2">{t(LanguageKey.SettingGeneralAiModelsDirectVoiceSupport)}</div>

                  <ToggleCheckBoxButton
                    handleToggle={(e: ChangeEvent<HTMLInputElement>) => setIsDirectVoiceSupport(e.target.checked)}
                    checked={isDirectVoiceSupport}
                    name="isDirectVoiceSupport"
                    title="Direct Voice Support"
                    role="switch"
                  />
                </div>
                <div className="explain">{t(LanguageKey.SettingGeneralAiModelsDirectVoiceSupportDescription)}</div>
              </div>
            </div>
            {/* Save button */}
            <div className="headerandinput">
              <button className="saveButton" onClick={handleSave} disabled={isSaving} aria-busy={isSaving}>
                {isSaving ? <RingLoader /> : t(LanguageKey.update)}
              </button>
            </div>
          </>
        )}
        {!isLoading && !RoleAccess(session, PartnerRole.Automatics) && <NotAllowedCard />}
      </div>
    </div>
  );
}

export default AiModels;
