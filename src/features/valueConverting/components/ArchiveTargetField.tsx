import { VStack } from '@navikt/ds-react';
import { useMemo, useState } from 'react';
import { ControllerFieldState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import SearchField from '../../../shared/components/inputs/SearchField';
import StringField from '../../../shared/components/inputs/StringField';
import UrlTemplateBuilder from '../../configuration/components/mapping/value/select/urlTemplateBuilder/UrlTemplateBuilder';
import { resolveSelectableInputType } from '../../configuration/util/urlTemplateUtils';
import { ISelectable } from '../types/Selectable';
import { ArchiveTargetType } from '../types/ValueConvertingTemplate';
import { getLookupReferences, useArchiveTargetOptions } from '../util/archiveTargetLookups';
import ArchiveLookupFeedback from './ArchiveLookupFeedback';

type Mode = 'SELECT' | 'DYNAMIC' | 'URL_TEMPLATE';

type Props = {
    name: string;
    displayName: string;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    fieldState: ControllerFieldState;
    target?: ArchiveTargetType;
    targetTypes: ArchiveTargetType[];
    sharedOptions: ISelectable[];
};

const customMode = '$customValue';
const referenceMode = '$urlTemplate';

export default function ArchiveTargetField({
    name,
    displayName,
    value,
    onChange,
    onBlur,
    fieldState,
    target,
    targetTypes,
    sharedOptions,
}: Props) {
    const { t } = useTranslation('translations', { keyPrefix: 'pages.configuration.label' });
    const [mode, setMode] = useState<Mode>();
    const [lookupValues, setLookupValues] = useState<Record<string, string>>({});

    const dependentSources = useMemo(
        () =>
            target?.selection.selectablesSources?.filter(
                (source) => getLookupReferences(source).length
            ),
        [target]
    );
    const lookupReferences = [...new Set(dependentSources?.flatMap(getLookupReferences))];
    const dependentOptions = useArchiveTargetOptions(dependentSources, lookupValues);
    const selectables = [
        ...(target?.selection.selectables ?? []),
        ...sharedOptions,
        ...dependentOptions.options,
    ];
    const referenceTemplate = target?.selection.referenceTemplate;
    const activeMode =
        mode ??
        (lookupReferences.length && value && lookupReferences.some((key) => !lookupValues[key])
            ? 'SELECT'
            : resolveSelectableInputType(undefined, value, selectables, referenceTemplate));

    return (
        <VStack gap="space-4">
            {lookupReferences.map((key) => {
                const dependency = targetTypes.find((type) => type.archiveFieldKey === key);
                return (
                    dependency && (
                        <LookupDependency
                            key={key}
                            name={`${name}-${key}`}
                            target={dependency}
                            value={lookupValues[key] ?? ''}
                            onChange={(nextValue) => {
                                if (nextValue === (lookupValues[key] ?? '')) return;
                                setLookupValues((current) => ({ ...current, [key]: nextValue }));
                                if (activeMode === 'SELECT') {
                                    setMode('SELECT');
                                    onChange('');
                                }
                            }}
                        />
                    )
                );
            })}
            <ArchiveLookupFeedback
                failed={dependentOptions.failed}
                retry={dependentOptions.retry}
            />
            <SearchField
                name={name}
                displayName={displayName}
                value={
                    activeMode === 'DYNAMIC'
                        ? customMode
                        : activeMode === 'URL_TEMPLATE'
                          ? referenceMode
                          : value
                }
                selectables={[
                    { displayName: `- ${t('resetValue')} -`, value: '' },
                    { displayName: t('customValue'), value: customMode },
                    ...(referenceTemplate
                        ? [{ displayName: t('urlTemplate'), value: referenceMode }]
                        : []),
                    ...selectables,
                ]}
                fieldState={activeMode === 'SELECT' ? fieldState : undefined}
                onBlur={onBlur}
                fullWidth
                onChange={(selected) => {
                    const nextMode =
                        selected === customMode
                            ? 'DYNAMIC'
                            : selected === referenceMode
                              ? 'URL_TEMPLATE'
                              : 'SELECT';
                    setMode(nextMode);
                    onChange(nextMode === 'SELECT' ? (selected ?? '') : '');
                }}
            />
            {activeMode === 'DYNAMIC' && (
                <StringField
                    name={`${name}-custom`}
                    displayName={t('customValue')}
                    fieldState={fieldState}
                    multiline
                    fullWidth
                    onBlur={onBlur}
                    value={value}
                    onChange={(event) => {
                        setMode('DYNAMIC');
                        onChange(event.target.value);
                    }}
                />
            )}
            {activeMode === 'URL_TEMPLATE' && (
                <UrlTemplateBuilder
                    name={name}
                    fieldState={fieldState}
                    referenceTemplate={referenceTemplate}
                    selectedValue={value}
                    onChange={(url) => {
                        setMode('URL_TEMPLATE');
                        onChange(url);
                    }}
                />
            )}
        </VStack>
    );
}

function LookupDependency({
    name,
    target,
    value,
    onChange,
}: {
    name: string;
    target: ArchiveTargetType;
    value: string;
    onChange: (value: string) => void;
}) {
    const options = useArchiveTargetOptions(target.selection.selectablesSources);
    return (
        <VStack gap="space-4">
            <ArchiveLookupFeedback failed={options.failed} retry={options.retry} />
            <SearchField
                name={name}
                displayName={target.displayName}
                selectables={[...(target.selection.selectables ?? []), ...options.options]}
                value={value}
                onChange={(selected) => onChange(selected ?? '')}
                fullWidth
            />
        </VStack>
    );
}
