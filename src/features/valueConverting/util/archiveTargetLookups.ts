import { useEffect, useEffectEvent, useMemo, useState } from 'react';

import useResourceRepository from '../../../shared/api/useResourceRepository';
import { sortSelectables } from '../../../shared/util/selectableUtils';
import { ISelectablesSources } from '../../configuration/types/FormTemplate';
import { createSource, Source } from '../../configuration/util/urlUtils';
import { ISelectable } from '../types/Selectable';

const emptyValues: Record<string, string> = {};
const emptyOptions: ISelectable[] = [];

export function getLookupReferences(source: ISelectablesSources): string[] {
    return [
        ...Object.values(source.valueRefPerPathParamKey ?? {}),
        ...Object.values(source.valueRefPerRequestParamKey ?? {}),
    ];
}

export function useArchiveTargetOptions(
    sources?: ISelectablesSources[],
    values = emptyValues
): ISelectable[] {
    const { getSelectables } = useResourceRepository();
    const requests = useMemo(
        () =>
            (sources ?? [])
                .map((source) => createSource(source, values))
                .filter((source): source is Source => source !== undefined),
        [sources, values]
    );
    const [result, setResult] = useState<{ requests: Source[]; options: ISelectable[] }>();

    const load = useEffectEvent(async (sources: Source[], signal: AbortSignal) => {
        const responses = await Promise.allSettled(
            sources.map(({ url, config }) =>
                getSelectables('/' + url.replace(/^\/+/, ''), { ...config, signal })
            )
        );
        if (signal.aborted) return;

        const options = responses.flatMap((response) =>
            response.status === 'fulfilled' ? sortSelectables(response.value.data) : []
        );
        setResult({ requests: sources, options });
    });

    useEffect(() => {
        if (!requests.length) return;
        const controller = new AbortController();
        void load(requests, controller.signal);
        return () => controller.abort();
    }, [requests]);

    return result?.requests === requests ? result.options : emptyOptions;
}
