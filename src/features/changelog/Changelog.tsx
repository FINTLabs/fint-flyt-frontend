import { BodyLong, Box, Heading, List, VStack } from '@navikt/ds-react';
import React, { useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import { AuthorizationContext } from '../../shared/context/AuthorizationContext';
import {
    getAboutByLanguage,
    getVersionDataByLanguage,
} from './textHelpers/VersionTexts';

const Changelog: React.FC = () => {
    const { i18n } = useTranslation();
    const { authorized, getAuthorization } = useContext(AuthorizationContext);
    const history = useNavigate();

    useEffect(() => {
        if (authorized === false) {
            history('/forbidden');
        }
    }, [authorized]);

    useEffect(() => {
        getAuthorization();
    }, []);

    return (
        <Box
            id={'version-information'}
            background={"default"}
            maxWidth={'var(--ax-breakpoint-lg)'}
        >
            <VStack gap="space-64">
                <BodyLong>{getAboutByLanguage(i18n.language)}</BodyLong>

                <VStack gap="space-32">
                    {getVersionDataByLanguage(i18n.language).map((value, i) => (
                        <VStack key={i} gap="space-0">
                            <Heading level="2" size="small" spacing={false}>
                                {value.heading}
                            </Heading>

                            <List as="ul">
                                {value.updates.map((u, liIndex) => (
                                    <List.Item key={liIndex}>
                                        {u.title && <strong>{u.title} </strong>}
                                        {u.text}
                                    </List.Item>
                                ))}
                            </List>
                        </VStack>
                    ))}
                </VStack>
            </VStack>
        </Box>
    );
};
export default Changelog;
