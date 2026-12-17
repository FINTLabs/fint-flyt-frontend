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

    // Checks whether the searched case exists: true on 204, false only when nothing matched (404). Other errors, such
    // as 502/504 when the archive fails, and other successes, such as an HTML page that is no answer from the
    // gateway, reject.
    const search = (source: Source): Promise<boolean> => {
        // Template URLs have no leading slash (like in useSelectables); without one the base path runs into them.
        return get<unknown>(API_URL, '/' + source.url, source.config).then(
            (response: AdapterResponse<unknown>): boolean => {
                if (response.status === 204) {
                    return true;
                }
                throw new Error(`Search response from ${source.url} is not a valid answer`);
            },
            (err: ProblemDetail) => {
                if (err?.status === 404) {
                    return false;
                }
                throw err;
            }
        );
    };

    return {
        getClasses,
        getResource,
        getSelectables,
        search,
    };
}
