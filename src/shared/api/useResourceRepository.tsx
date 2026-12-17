import { useContext } from 'react';

import { ApiSelectableResource } from '../../features/configuration/types/Selectable';
import { Source } from '../../features/configuration/util/urlUtils';
import { AdapterRequestConfigType, AdapterResponse, ApiAdapterContext } from './ApiAdapterContext';
import { ProblemDetail } from './utils/apiErrorUtils';

const API_URL = import.meta.env.VITE_API_ARCH || '';

export default function useResourceRepository() {
    const { get } = useContext(ApiAdapterContext);

    const getClasses = (link: string) => {
        return get(API_URL, `/api/intern/arkiv/kodeverk/klasse/`, {
            params: { klassifikasjonssystemLink: link },
        });
    };

    const getResource = (resource: string) => {
        return get(API_URL, `/api/intern/arkiv/kodeverk/${resource}`);
    };

    const getSelectables = (
        url: string,
        config?: AdapterRequestConfigType
    ): Promise<AdapterResponse<ApiSelectableResource[]>> => {
        return get<ApiSelectableResource[]>(API_URL, url, config);
    };

    const getSelectableKodeverkFormat = () => {
        return get<ApiSelectableResource[]>(API_URL, '/api/intern/arkiv/kodeverk/format');
    };

    const getSak = (caseYear: number | string, id: number | string) => {
        return get(API_URL, `/api/intern/arkiv/saker/${caseYear}/${id}/tittel`, {
            timeout: 10000,
        });
    };

    // Resolves undefined only when nothing matched (404). Other errors, such as 502/504 when the archive fails, and
    // a success without a usable value (empty or unreadable body), reject.
    const search = (source: Source): Promise<{ value: string } | undefined> => {
        // Template URLs have no leading slash (like in useSelectables); without one the base path runs into them.
        return get<unknown>(API_URL, '/' + source.url, source.config).then(
            (response: AdapterResponse<unknown>): { value: string } => {
                const value = (response.data as { value?: unknown } | null)?.value;
                if (typeof value !== 'string' || value.trim() === '') {
                    throw new Error(`Search response from ${source.url} has no value`);
                }
                return { value };
            },
            (err: ProblemDetail) => {
                if (err?.status === 404) {
                    return undefined;
                }
                throw err;
            }
        );
    };

    return {
        getClasses,
        getSelectableKodeverkFormat,
        getResource,
        getSelectables,
        getSak,
        search,
    };
}
