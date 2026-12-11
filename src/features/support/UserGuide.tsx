import { Box, Label, Link, List, VStack } from '@navikt/ds-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';

import {
    getStatusDescriptionsByLanguage,
    getUserGuideByLanguage,
    getWordListByLanguage,
} from './util/supportUtil';

const UserGuide: React.FC = () => {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.support' });
    const { i18n } = useTranslation();

    return (
        <VStack gap="space-24">
            <Box
                background={"default"}
                padding="space-24"
                paddingBlock="space-32 space-16"
                borderRadius={"8"}
                borderWidth="2"
                borderColor={"neutral-subtle"}
            >
                <Label>{t('userGuide')}</Label>
                <List as="ul" id={'guide-list'}>
                    {getUserGuideByLanguage(i18n.language).map((item, index) => {
                        return <List.Item key={index}>{item}</List.Item>;
                    })}
                </List>
                <Label>{t('wordList')}</Label>
                <List as="ul" id={'guide-dictionary'}>
                    {getWordListByLanguage(i18n.language).map((item, index) => {
                        return <List.Item key={index}>{item}</List.Item>;
                    })}
                </List>
                <Label>{t('statusDescriptions')}</Label>
                <List as="ul" id={'guide-status-events'}>
                    {getStatusDescriptionsByLanguage(i18n.language).map((item, index) => {
                        return (
                            <List.Item key={index}>
                                <span dangerouslySetInnerHTML={{ __html: item }} />
                            </List.Item>
                        );
                    })}
                </List>
                <Link as={RouterLink} to={'/'} id={'back-link'}>
                    {t('back')}
                </Link>
            </Box>
        </VStack>
    );
};

export default UserGuide;
