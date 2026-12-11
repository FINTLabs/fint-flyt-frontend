import { LocalAlert, LocalAlertProps } from '@navikt/ds-react';
import * as React from 'react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { transformPath } from '../util/problemDetailUtil';
import styles from './AlertMessage.module.css';

type SnackbarProps = {
    id: string;
    status: LocalAlertProps['status'];
    onClose: (event: React.SyntheticEvent | Event, reason?: string) => void;
    autoHideDuration?: number;
    open: boolean;
    title: string;
    content?: string;
    errors?: string[];
};

const AlertMessage: React.FunctionComponent<SnackbarProps> = ({
    id,
    status,
    onClose,
    autoHideDuration = 4000,
    open,
    title,
    content,
    errors,
}: SnackbarProps) => {
    const timeoutRef = useRef<NodeJS.Timeout | string | number | undefined>(undefined);
    useEffect(() => {
        if (open && status !== 'error') {
            timeoutRef.current = setTimeout(() => {
                onClose(new Event('close'), 'timeOut');
            }, autoHideDuration);
        }

        return () => {
            clearTimeout(timeoutRef.current);
        };
    }, [open]);

    if (!open) {
        return null;
    }

    return createPortal(
        <div className={styles.toast}>
            <LocalAlert id={id} status={status} size="small">
                <LocalAlert.Header>
                    <LocalAlert.Title>{title}</LocalAlert.Title>
                    <LocalAlert.CloseButton onClick={onClose} />
                </LocalAlert.Header>

                {content && (
                    <LocalAlert.Content>
                        {status === 'error' ? (
                            <ValidationErrorContent message={content} errors={errors} />
                        ) : (
                            content
                        )}
                    </LocalAlert.Content>
                )}
            </LocalAlert>
        </div>,
        document.body
    );
};

export default AlertMessage;

export function ValidationErrorContent({
    message,
    errors,
}: {
    message: string;
    errors?: string[];
}) {
    const validationErrors = errors?.length ? errors : parseValidationErrors(message);
    if (!validationErrors) {
        return message;
    }

    return (
        <div>
            <strong>Validation errors:</strong>
            <ul className={styles.validationErrorList}>
                {validationErrors.map((error, index) => (
                    <li key={index}>
                        <ValidationErrorItem error={error} />
                    </li>
                ))}
            </ul>
        </div>
    );
}

// Fallback for ApiErrorResponse, where the errors are only in the message text:
// "Validation errors: ['path message', 'path message']"
function parseValidationErrors(message: string): string[] | undefined {
    if (!message.includes('Validation errors') && !message.includes('Validation error')) {
        return undefined;
    }

    const match = message.match(/\[(.*)\]/s);
    if (!match) {
        return undefined;
    }

    const rawList = match[1];

    return rawList.split(/',\s*'/).map((e) => e.replace(/^'/, '').replace(/'$/, ''));
}

function ValidationErrorItem({ error }: { error: string }) {
    const matches = [...error.matchAll(/\[(.*?)\]/g)];

    const lastMatch = matches.length ? matches[matches.length - 1][1] : null;

    const hasMetadataReference = lastMatch && error.trim().endsWith(']') && error.includes(':');

    // Denne er ikke helt clean, men siden vi sjekker etter "Validation error" i message så kan vi anta...
    const containsIndex = error.indexOf(' contains ');
    const pathToErrorLocation = containsIndex !== -1 ? error.substring(0, containsIndex) : error;

    const readablePathToErrorLocation = transformPath(pathToErrorLocation);

    if (hasMetadataReference) {
        const faultyMetadataMatch = lastMatch;
        const lastBracketIndex = error.lastIndexOf('[');

        const middleText = error
            .substring(containsIndex, lastBracketIndex)
            .trim()
            .replace(/:\s*$/, '');

        const faultyMetadata = faultyMetadataMatch
            .split(',')
            .map((ref) => ref.trim())
            .filter(Boolean);
        return (
            <div>
                <div className={styles.errorPathWithSpacing}>
                    {readablePathToErrorLocation}
                </div>
                <ul>
                    {middleText && <li>{middleText.replace(':', '')}:</li>}
                    <ul>
                        {faultyMetadata.map((ref, i) => (
                            <li key={i}>{ref}</li>
                        ))}
                    </ul>
                </ul>
            </div>
        );
    }

    const middleText = containsIndex !== -1 ? error.substring(containsIndex).trim() : '';

    return (
        <div>
            <div className={styles.errorPath}>{readablePathToErrorLocation}</div>

            {middleText && (
                <ul className={styles.errorDetailList}>
                    <li>{middleText}</li>
                </ul>
            )}
        </div>
    );
}
