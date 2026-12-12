import React, { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "react-i18next";
import { LanguageKey } from "brancy/i18n/languageKeys";
import { BaseNodeProps, NodeData } from "brancy/components/messages/aiflow/flowNode/types";
import { clientFetchApi } from "brancy/helper/clientFetchApi";
import { MethodType } from "brancy/helper/api";
import { IPrompts, ITotalPrompt } from "brancy/models/interfaces";
import styles from "./AiNode.module.css";
import DragDrop from "brancy/components/design/dragDrop/dragDrop";

const MAX_PAGES = 10;

export const AiNode: React.FC<BaseNodeProps> = ({ node, updateNodeData }) => {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [prompts, setPrompts] = useState<ITotalPrompt[]>([]);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    (async () => {
      const all: ITotalPrompt[] = [];
      let nextMaxId: string | null = null;
      try {
        for (let page = 0; page < MAX_PAGES; page++) {
          const cursor: string | undefined = nextMaxId ?? undefined;
          const res: { succeeded: boolean; value: IPrompts } = await clientFetchApi<boolean, IPrompts>(
            "/api/ai/GetPrompts",
            {
              methodType: MethodType.get,
              session: session,
              data: null,
              queries: [{ key: "nextMaxId", value: cursor }],
              onUploadProgress: undefined,
            },
          );
          if (!res.succeeded || !res.value) break;
          all.push(...res.value.items);
          nextMaxId = res.value.nextMaxId;
          if (!nextMaxId) break;
        }
      } catch {
        // list stays partial/empty
      }
      if (!cancelled) setPrompts(all);
    })();
    return () => {
      cancelled = true;
    };
  }, [session]);

  const savedPromptId = node.data?.promptId ? String(node.data.promptId) : "";
  const savedPromptTitle: string = node.data?.promptTitle ?? "";

  const options = useMemo<React.JSX.Element[]>(
    () => [
      <div key="" id="">
        {t(LanguageKey.New_Flow_ai_select)}
      </div>,
      ...(savedPromptId && !prompts.some((p) => p.promptId === savedPromptId)
        ? [
            <div key={savedPromptId} id={savedPromptId}>
              {savedPromptTitle || savedPromptId}
            </div>,
          ]
        : []),
      ...prompts.map((p) => (
        <div key={p.promptId} id={p.promptId}>
          {p.title}
        </div>
      )),
    ],
    [prompts, savedPromptId, savedPromptTitle, t],
  );

  const selectedIndex = useMemo(() => {
    if (!savedPromptId) return 0;
    const idx = options.findIndex((opt) => opt.props.id === savedPromptId);
    return idx === -1 ? 0 : idx;
  }, [options, savedPromptId]);

  return (
    <div className={styles.container}>
      <DragDrop
        data={options}
        item={selectedIndex}
        handleOptionSelect={(id: string) => {
          if (!id) {
            updateNodeData(node.id, { promptId: "", promptTitle: "" });
            return;
          }
          const selected = prompts.find((p) => p.promptId === id);
          if (selected) {
            updateNodeData(node.id, { promptId: selected.promptId, promptTitle: selected.title });
          } else if (id === savedPromptId) {
            updateNodeData(node.id, { promptId: savedPromptId, promptTitle: savedPromptTitle });
          }
        }}
      />
    </div>
  );
};

export const getAiNodeHeight = (node: NodeData): number => 60;

export const aiNodeClassName = styles.nodeContainer;
