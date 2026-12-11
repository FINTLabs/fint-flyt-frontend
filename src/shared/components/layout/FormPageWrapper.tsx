import { Box } from '@navikt/ds-react';
import { ReactElement } from 'react';

type FormWrapperProps = {
    children: ReactElement;
    id?: string;
};

const FormPageWrapper = ({ id, children }: FormWrapperProps) => {
    return (
        <Box
            id={id}
            marginInline={'auto'}
            background={"default"}
            padding="space-24"
            borderRadius={"8"}
            borderWidth="1"
            borderColor={"neutral-subtle"}
            maxWidth={'var(--ax-breakpoint-md)'}
            width={'100%'}
        >
            {children}
        </Box>
    );
};

export default FormPageWrapper;
