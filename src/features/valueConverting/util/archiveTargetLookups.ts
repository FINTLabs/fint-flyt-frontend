import {
    createContext,
    createElement,
    ReactNode,
    useContext,
    useEffect,
    useEffectEvent,
    useMemo,
    useRef,
    useState,
} from 'react';

import useResourceRepository from '../../../shared/api/useResourceRepository';
import { sortSelectables } from '../../../shared/util/selectableUtils';
import { ISelectablesSources } from '../../configuration/types/FormTemplate';
import { ApiSelectableResource } from '../../configuration/types/Selectable';
import { createSource, Source } from '../../configuration/util/urlUtils';
import { ISelectable } from '../types/Selectable';

const LookupCacheContext = createContext<Map<string, Promise<ApiSelectableResource[]>> | null>(
    null
);

export function ArchiveLookupProvider({ children }: { children: ReactNode }) {
    const cache = useRef(new Map<string, Promise<ApiSelectableResource[]>>());
    return createElement(LookupCacheContext.Provider, { value: cache.current }, children);
}

const emptyValues: Record<string, string> = {};
const emptyOptions: ISelectable[] = [];

export function getLookupReferences(source: ISelectablesSources): string[] {
    return [
        ...Object.values(source.valueRefPerPathParamKey ?? {}),
        ...Object.values(source.valueRefPerRequestParamKey ?? {}),
    ];
}

export function useArchiveTargetOptions(sources?: ISelectablesSources[], values = emptyValues) {
    const { getSelectables } = useResourceRepository();
    const cache = useContext(LookupCacheContext);
    const [attempt, setAttempt] = useState(0);
    const requests = useMemo(
        () =>
            (sources ?? [])
                .map((source) => createSource(source, values))
                .filter((source): source is Source => source !== undefined),
        [sources, values]
    );
    const [result, setResult] = useState<{
        requests: Source[];
        options: ISelectable[];
        failed: boolean;
    }>();

    const load = useEffectEvent(async (sources: Source[], signal: AbortSignal) => {
        const responses = await Promise.allSettled(
            sources.map(({ url, config }) => {
                const key = JSON.stringify([url, config]);
                const existing = cache?.get(key);
                if (existing) return existing;
                const request = getSelectables('/' + url.replace(/^\/+/, ''), config)
                    .then(({ data }) => data)
                    .catch((error) => {
                        cache?.delete(key);
                        throw error;
                    });
                cache?.set(key, request);
                return request;
            })
        );
        if (signal.aborted) return;

        const options = responses.flatMap((response) =>
            response.status === 'fulfilled' ? sortSelectables(response.value) : []
        );
        setResult({
            requests: sources,
            options,
            failed: responses.some((response) => response.status === 'rejected'),
        });
    });

    useEffect(() => {
        if (!requests.length) return;
        const controller = new AbortController();
        void load(requests, controller.signal);
        return () => controller.abort();
    }, [requests, attempt]);

    return {
        options: result?.requests === requests ? result.options : emptyOptions,
        failed: result?.requests === requests && result.failed,
        retry: () => setAttempt((value) => value + 1),
    };
}
