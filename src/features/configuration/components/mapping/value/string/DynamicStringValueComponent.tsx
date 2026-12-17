import { BodyShort, HStack, Textarea } from '@navikt/ds-react';
import * as React from 'react';
import { BaseSyntheticEvent, forwardRef, useEffect, useRef, useState } from 'react';
import { useDrop } from 'react-dnd';
import { ControllerFieldState, Noop } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import useResourceRepository from '../../../../../../shared/api/useResourceRepository';
import { ValueType } from '../../../../types/Metadata/IntegrationMetadata';
import { ITag } from '../../../../types/Metadata/Tag';
import { Search } from '../../../../util/urlUtils';
import { SearchButton } from '../../../buttons/SearchButton';
import DisplayNameWithHelpText from '../../../../../../shared/components/inputs/DisplayNameWithHelpText';
import formStyles from '../../../../../../shared/components/inputs/formStyles.module.css';

interface Props {
    displayName?: string;
    description?: string;
    search?: Search;
    accept: ValueType[];
    disabled?: boolean;
    onChange?: (value: string) => void;
    onBlur?: Noop;
    name: string;
    value: string | null;
    fieldState: ControllerFieldState | undefined;
}

const DynamicStringValueComponent: React.FunctionComponent<Props> = forwardRef<
    HTMLTextAreaElement,
    Props
>((props: Props, ref) => {
    const ResourceRepository = useResourceRepository();
    const [searchResult, setSearchResult] = useState<string>();
    // Only the latest search may set the result: an older, slower answer must not overwrite it.
    const latestSearchId = useRef(0);
    const absoluteKey: string = props.name;
    const { t } = useTranslation('translations', { keyPrefix: 'pages.configuration' });

    const [{ canDrop, isOver }, dropRef] = useDrop({
        accept: props.accept,
        drop: (tag: ITag) => {
            if (!props.disabled) {
                if (props.onChange) {
                    if (props.value === undefined || props.value === '') {
                        props.onChange(tag.value);
                    } else {
                        props.onChange(props.value + tag.value);
                    }
                }
            }
        },
        collect: (monitor) => ({
            canDrop: monitor.canDrop(),
            isOver: monitor.isOver(),
        }),
    });

    useEffect(() => {
        latestSearchId.current++;
        setSearchResult(undefined);
    }, [props.search]);

    let dropClassName = formStyles.dynamicInput;
    if (canDrop && isOver && !props.disabled) {
        dropClassName = `${formStyles.dynamicInput} ${formStyles.dynamicInputActive}`;
    } else if (canDrop && !props.disabled) {
        dropClassName = `${formStyles.dynamicInput} ${formStyles.dynamicInputCanDrop}`;
    }

    return (
        <div
            id={'dnd-value-component-' + absoluteKey}
            ref={dropRef as unknown as React.Ref<HTMLDivElement>}
            key={absoluteKey}
            className={formStyles.inputFullWidth}
        >
            <HStack gap="space-8" align="end" wrap={false} width="100%">
                <Textarea
                    id={absoluteKey}
                    className={`${formStyles.input} ${formStyles.inputFullWidth} ${dropClassName}`}
                    autoComplete="off"
                    size="small"
                    minRows={1}
                    maxRows={5}
                    label={
                        props.displayName ? (
                            <DisplayNameWithHelpText
                                displayName={props.displayName}
                                description={props.description}
                            />
                        ) : undefined
                    }
                    disabled={props.disabled}
                    onChange={(e: BaseSyntheticEvent) => {
                        if (props.onChange) {
                            props.onChange(e.target.value);
                        }
                    }}
                    onBlur={props.onBlur}
                    value={props.value ?? ''}
                    name={props.name}
                    ref={ref}
                    errorId={`error-message-${absoluteKey}`}
                    error={
                        props.fieldState?.error ? (
                            <span data-testid="error-message">{t('label.formatError')}</span>
                        ) : undefined
                    }
                />
                {props.search && (
                    <SearchButton
                        onClick={() => {
                            if (props.search?.source) {
                                const searchId = ++latestSearchId.current;
                                ResourceRepository.search(props.search.source)
                                    .then((found: boolean) => {
                                        if (searchId === latestSearchId.current) {
                                            setSearchResult(
                                                'Søkeresultat: ' +
                                                    (found ? 'Saken finnes' : 'Ingen treff')
                                            );
                                        }
                                    })
                                    .catch(() => {
                                        if (searchId === latestSearchId.current) {
                                            setSearchResult('Søket feilet. Prøv igjen senere.');
                                        }
                                    });
                            }
                        }}
                    />
                )}
            </HStack>
            {searchResult && (
                <BodyShort size={'small'} style={{ padding: 'var(--ax-space-4)' }}>
                    {searchResult}
                </BodyShort>
            )}
        </div>
    );
});

DynamicStringValueComponent.displayName = 'DynamicStringValueComponent';
export default DynamicStringValueComponent;
