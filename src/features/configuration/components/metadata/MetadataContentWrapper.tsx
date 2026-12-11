import { ExpansionCard, HStack, VStack } from '@navikt/ds-react';
import * as React from 'react';

export type Props = {
    id: string;
    title?: string;
    description?: string;
    children?: React.ReactNode;
    active?: boolean;
};

const MetadataContentWrapper: React.FC<Props> = ({ id, title, description, children, active }) => {
    return (
        <ExpansionCard
            id={id}
            size="small"
            aria-label={title ?? ''}
            defaultOpen={true}
            className={active ? 'active' : ''}
        >
            <ExpansionCard.Header>
                <ExpansionCard.Title as="h4" size="small">
                    {title}
                </ExpansionCard.Title>
                {description && (
                    <ExpansionCard.Description>
                        <HStack align={'center'} gap="space-8">
                            {description}
                        </HStack>
                    </ExpansionCard.Description>
                )}
            </ExpansionCard.Header>
            <ExpansionCard.Content>
                <VStack gap="space-4">{children}</VStack>
            </ExpansionCard.Content>
        </ExpansionCard>
    );
};

export default MetadataContentWrapper;
