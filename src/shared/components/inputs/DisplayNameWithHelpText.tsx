import { HelpText, HStack } from '@navikt/ds-react';
import * as React from 'react';

import formStyles from './formStyles.module.css';

interface Props {
    displayName: string;
    description?: string;
}

const DisplayNameWithHelpText: React.FunctionComponent<Props> = ({
    displayName,
    description,
}) => {
    return (
        <HStack gap="space-4" align="center">
            {displayName}
            {description && (
                <HelpText className={formStyles.helpText} placement="top">
                    {description}
                </HelpText>
            )}
        </HStack>
    );
};

export default DisplayNameWithHelpText;
