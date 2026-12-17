import {
    Box,
    Button,
    Fieldset,
    Heading,
    HGrid,
    HStack,
    InlineMessage,
    Loader,
    VStack,
} from '@navikt/ds-react';
import React, { useContext, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';

import useIntegrationConfigurationRepository from '../../../shared/api/useIntegrationConfigurationRepository';
import useResourceRepository from '../../../shared/api/useResourceRepository';
import { ProblemDetail } from '../../../shared/api/utils/apiErrorUtils';
import DisplayNameWithHelpText from '../../../shared/components/inputs/DisplayNameWithHelpText';
import FieldArray from '../../../shared/components/inputs/FieldArray';
import styles from '../../../shared/components/inputs/formStyles.module.css';
import SearchField from '../../../shared/components/inputs/SearchField';
import SelectField from '../../../shared/components/inputs/SelectField';
import StringField from '../../../shared/components/inputs/StringField';
import FormPageWrapper from '../../../shared/components/layout/FormPageWrapper';
import { AuthorizationContext } from '../../../shared/context/AuthorizationContext';
import { IAlertContent } from '../../../shared/types/AlertContent';
import { sortSelectables } from '../../../shared/util/selectableUtils';
import { ISourceApplication } from '../../configuration/types/SourceApplication';
import { ISelectable } from '../types/Selectable';
import { IValueConverting } from '../types/ValueConverting';
import {
    ValueConvertingRowField,
    ValueConvertingSelectField,
    ValueConvertingSelectionKey,
    ValueConvertingTemplate,
} from '../types/ValueConvertingTemplate';
import {
    ArchiveLookupProvider,
    getLookupReferences,
    useArchiveTargetOptions,
} from '../util/archiveTargetLookups';
import ArchiveLookupFeedback from './ArchiveLookupFeedback';
import ArchiveTargetField from './ArchiveTargetField';

type Props = {
    existingValueConverting: IValueConverting | undefined;
    setExistingValueConverting: React.Dispatch<React.SetStateAction<IValueConverting | undefined>>;
    setNewValueConverting: React.Dispatch<React.SetStateAction<boolean>>;
    isEdit?: boolean;
    onAlert: (content: IAlertContent) => void;
    onSuccess: (content: IAlertContent) => void;
};

type IValueConvertingFormData = Omit<IValueConverting, 'convertingMap' | 'fromApplicationId'> & {
    fromApplicationId: string;
    convertingArray: { from: string; to: string }[];
};

const textTypeId = 'text';

function allowsFromType(fromTypeId: string, toTypeId?: string) {
    return fromTypeId !== 'mediatype' || toTypeId === 'filformat';
}

function toFormData(
    valueConverting: IValueConverting,
    conversions: ValueConvertingTemplate['conversions']
): IValueConvertingFormData {
    const { [conversions.payloadKey]: conversionMap, ...fields } = valueConverting;
    return {
        ...fields,
        fromApplicationId: String(fields.fromApplicationId),
        fromTypeId: allowsFromType(fields.fromTypeId, fields.toTypeId) ? fields.fromTypeId : '',
        [conversions.key]: Object.entries(conversionMap).map(([from, to]) => ({
            [conversions.from.key]: from,
            [conversions.to.key]: to,
        })),
    };
}

function getRowInput(
    field: ValueConvertingRowField,
    selections: Partial<Pick<IValueConvertingFormData, ValueConvertingSelectionKey>>
) {
    const override = field.inputOverride;
    return override && selections[override.field] === override.value ? override.input : field.input;
}

export const ValueConvertingForm: React.FunctionComponent<Props> = (props) => {
    const { getValueConvertingTemplate } = useIntegrationConfigurationRepository();
    const { t } = useTranslation('translations', { keyPrefix: 'pages.valueConverting' });
    const [template, setTemplate] = useState<ValueConvertingTemplate | null>();

    useEffect(() => {
        const controller = new AbortController();
        getValueConvertingTemplate(controller.signal)
            .then(({ data }) => {
                if (!controller.signal.aborted) {
                    setTemplate(
                        data?.name && data.from && data.to && data.conversions ? data : null
                    );
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) setTemplate(null);
            });
        return () => controller.abort();
    }, [getValueConvertingTemplate]);

    const cancelButton = (
        <Button
            size="small"
            as={RouterLink}
            type="button"
            variant="secondary"
            id="cancel-button"
            onClick={() => {
                props.setExistingValueConverting(undefined);
                props.setNewValueConverting(false);
            }}
            to="/valueconverting"
        >
            {t('button.cancel')}
        </Button>
    );

    return (
        <FormPageWrapper>
            {template ? (
                <ArchiveLookupProvider>
                    <ValueConvertingTemplateForm
                        {...props}
                        template={template}
                        cancelButton={cancelButton}
                    />
                </ArchiveLookupProvider>
            ) : (
                <VStack gap="space-24">
                    {template === null ? (
                        <InlineMessage status="error">{t('genericError')}</InlineMessage>
                    ) : (
                        <Loader size="medium" />
                    )}
                    <HStack justify="end">{cancelButton}</HStack>
                </VStack>
            )}
        </FormPageWrapper>
    );
};

type TemplateFormProps = Pick<
    Props,
    'existingValueConverting' | 'isEdit' | 'onAlert' | 'onSuccess'
> & {
    template: ValueConvertingTemplate;
    cancelButton: React.ReactElement;
};

function ValueConvertingTemplateForm({
    existingValueConverting,
    isEdit,
    onAlert,
    onSuccess,
    template,
    cancelButton,
}: TemplateFormProps) {
    const repository = useIntegrationConfigurationRepository();
    const { getSelectables } = useResourceRepository();
    const { getAllSourceApplications } = useContext(AuthorizationContext);
    const { t } = useTranslation('translations', { keyPrefix: template.translationKeyPrefix });
    const { name, from, to, conversions, targetTypes } = template;
    const [sourceApplications, setSourceApplications] = useState<ISourceApplication[]>([]);
    const [lookupOptions, setLookupOptions] = useState<Record<string, ISelectable[]>>({});
    const [existingNames, setExistingNames] = useState<string[]>([]);

    const loadOptions = useEffectEvent((signal: AbortSignal) => {
        if (
            [from.application, from.type, to.application, to.type].some(
                (field) => field.optionSource?.type === 'AUTHORIZED_SOURCE_APPLICATIONS'
            )
        ) {
            getAllSourceApplications(false)
                .then((applications) => {
                    if (!signal.aborted) setSourceApplications(applications);
                })
                .catch(console.error);
        }

        const lookupUrls = new Set(
            (targetTypes ? [conversions.from] : [conversions.from, conversions.to])
                .flatMap((field) => [field.input, field.inputOverride?.input])
                .flatMap((input) => (input?.type === 'SEARCH_SELECT' ? [input.optionsUrl] : []))
        );

        lookupUrls.forEach((url) => {
            getSelectables(url, { signal })
                .then(({ data }) => {
                    if (!signal.aborted) {
                        const options = sortSelectables(data);
                        setLookupOptions((current) => ({ ...current, [url]: options }));
                    }
                })
                .catch((error) => {
                    if (!signal.aborted) console.error(error);
                });
        });

        if (name.unique) {
            repository
                .getValueConvertings({
                    page: 0,
                    size: 1000,
                    sortProperty: 'id',
                    sortDirection: 'DESC',
                    excludeConvertingMap: true,
                })
                .then(({ data }) => {
                    if (!signal.aborted) {
                        setExistingNames(data.content?.map((value) => value.displayName) ?? []);
                    }
                })
                .catch(console.error);
        }
    });

    useEffect(() => {
        const controller = new AbortController();
        loadOptions(controller.signal);
        return () => controller.abort();
    }, [template]);

    const methods = useForm<IValueConvertingFormData>({
        defaultValues: existingValueConverting
            ? toFormData(existingValueConverting, conversions)
            : {},
    });
    const { rowsDisabled, fromInput, toInput, targetTypeId } = useWatch({
        control: methods.control,
        compute: (values) => ({
            rowsDisabled: conversions.enableRowChangesWhenAllSet.some(
                (key) => values[key] == null || values[key] === ''
            ),
            fromInput: getRowInput(conversions.from, values),
            toInput: getRowInput(conversions.to, values),
            targetTypeId: values[to.type.key],
        }),
    });
    const targetType = targetTypes?.find(({ value }) => value === targetTypeId);
    const sharedSources = useMemo(
        () =>
            targetType?.selection.selectablesSources?.filter(
                (source) => getLookupReferences(source).length === 0
            ),
        [targetType]
    );
    const sharedOptions = useArchiveTargetOptions(sharedSources);

    const onSubmit = (formData: IValueConvertingFormData) => {
        const { [conversions.key]: rows, ...fields } = formData;
        const convertingMap = Object.fromEntries(
            (rows ?? []).map((row) => [row[conversions.from.key], row[conversions.to.key]])
        );
        if (Object.keys(convertingMap).length < conversions.minItems) {
            onAlert({ severity: 'error', message: t('requiredConverting') });
            return;
        }

        const valueConverting: IValueConverting = {
            ...fields,
            fromApplicationId: Number(fields.fromApplicationId),
            [conversions.payloadKey]: convertingMap,
        };
        const saveRequest =
            isEdit && valueConverting.id
                ? repository.updateValueConverting(valueConverting.id, valueConverting)
                : repository.createValueConverting(valueConverting);

        saveRequest
            .then(() => {
                onSuccess({
                    severity: 'success',
                    message: isEdit ? t('updateSuccessfully') : t('saved'),
                });
            })
            .catch((error: ProblemDetail) => {
                onAlert({
                    severity: 'error',
                    message:
                        (isEdit ? t('updateError') : t('saveError')) +
                        (error.message ? error.message : t('genericError')) +
                        (error.status ? ', status: ' + error.status : ''),
                });
            });
    };

    function getOptions({ optionSource, selectables, key }: ValueConvertingSelectField) {
        if (key === from.type.key) {
            return (selectables ?? []).filter(({ value }) => allowsFromType(value, targetTypeId));
        }
        if (targetTypes && key === to.type.key) {
            const options: ISelectable[] = [...targetTypes];
            const textOption = selectables?.find(({ value }) => value === textTypeId);
            if (textOption && !options.some(({ value }) => value === textTypeId)) {
                options.push(textOption);
            }
            if (
                targetTypeId &&
                targetTypeId === existingValueConverting?.toTypeId &&
                !options.some(({ value }) => value === targetTypeId)
            ) {
                options.push({ value: targetTypeId, displayName: targetTypeId });
            }
            return options;
        }
        if (optionSource?.type !== 'AUTHORIZED_SOURCE_APPLICATIONS') return selectables ?? [];

        const savedValue = existingValueConverting?.[key];
        const retainedId =
            optionSource.retainCurrentOnEdit && savedValue != null ? String(savedValue) : undefined;
        const options = sourceApplications
            .filter(
                ({ id, available }) =>
                    !optionSource.availableOnly || available || String(id) === retainedId
            )
            .map(({ id, displayName }) => ({ value: String(id), displayName }));
        if (
            optionSource.useIdWhenCurrentNotFound &&
            retainedId !== undefined &&
            !options.some(({ value }) => value === retainedId)
        ) {
            options.push({ value: retainedId, displayName: retainedId });
        }
        return options;
    }

    function renderSelect(select: ValueConvertingSelectField) {
        const label = t(select.labelKey);
        return (
            <Controller
                key={select.key}
                name={select.key}
                defaultValue=""
                rules={{ required: select.required && t('requiredField') }}
                render={({ field, fieldState }) => (
                    <SelectField
                        {...field}
                        onChange={(value) => {
                            if (select.key === to.type.key && value !== field.value) {
                                if (!allowsFromType(methods.getValues(from.type.key), value)) {
                                    methods.setValue(from.type.key, '', { shouldDirty: true });
                                }
                                if (targetTypes) {
                                    methods.getValues(conversions.key)?.forEach((_, index) => {
                                        methods.setValue(
                                            `${conversions.key}.${index}.${conversions.to.key}`,
                                            '',
                                            { shouldDirty: true }
                                        );
                                    });
                                }
                            }
                            field.onChange(value);
                        }}
                        fieldState={fieldState}
                        displayName={label}
                        emptyOptionLabel={
                            select.emptyOptionLabelKey
                                ? t(select.emptyOptionLabelKey, { field: label })
                                : undefined
                        }
                        selectables={getOptions(select)}
                    />
                )}
            />
        );
    }

    function renderRowField(
        rowField: ValueConvertingRowField,
        input: ValueConvertingRowField['input'],
        index: number
    ) {
        return (
            <Controller
                name={`${conversions.key}.${index}.${rowField.key}`}
                defaultValue=""
                rules={{ required: rowField.required && t('requiredField') }}
                render={({ field, fieldState }) => {
                    const inputProps = {
                        ...field,
                        fieldState,
                        displayName: t(rowField.labelKey),
                        fullWidth: true,
                    };
                    if (
                        rowField.key === conversions.to.key &&
                        targetTypes &&
                        targetTypeId !== textTypeId
                    ) {
                        return (
                            <ArchiveTargetField
                                key={targetTypeId}
                                name={field.name}
                                displayName={inputProps.displayName}
                                fieldState={fieldState}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                target={targetType}
                                targetTypes={targetTypes}
                                sharedOptions={sharedOptions.options}
                            />
                        );
                    }
                    return input.type === 'SEARCH_SELECT' ? (
                        <SearchField
                            {...inputProps}
                            selectables={lookupOptions[input.optionsUrl] ?? []}
                        />
                    ) : (
                        <StringField {...inputProps} multiline />
                    );
                }}
            />
        );
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)}>
                <VStack gap="space-24">
                    <HStack gap="space-8" align="center">
                        <Heading size="small">
                            {isEdit ? t('editValueConverting') : t('createValueConverting')}
                        </Heading>
                    </HStack>
                    <Box id="name-container">
                        <Controller
                            name={name.key}
                            defaultValue=""
                            rules={{
                                required: name.required && t('requiredField'),
                                validate: (value) =>
                                    !name.unique ||
                                    (name.allowUnchangedOnEdit &&
                                        isEdit &&
                                        value === existingValueConverting?.[name.key]) ||
                                    !existingNames.includes(value) ||
                                    t('uniqueField'),
                            }}
                            render={({ field, fieldState }) => (
                                <StringField
                                    {...field}
                                    displayName={t(name.labelKey)}
                                    fieldState={fieldState}
                                />
                            )}
                        />
                    </Box>
                    <VStack gap="space-24" id="from-to-container" className={styles.inputDefault}>
                        {[from, to].map((group) => (
                            <Fieldset
                                key={group.application.key}
                                legend={
                                    <DisplayNameWithHelpText
                                        displayName={t(group.labelKey)}
                                        description={t(group.helpKey)}
                                    />
                                }
                            >
                                {renderSelect(group.application)}
                                {renderSelect(group.type)}
                            </Fieldset>
                        ))}
                    </VStack>
                    <Fieldset
                        id="value-convertings-container"
                        legend={
                            <DisplayNameWithHelpText
                                displayName={t(conversions.labelKey)}
                                description={t(conversions.helpKey)}
                            />
                        }
                    >
                        <ArchiveLookupFeedback
                            failed={sharedOptions.failed}
                            retry={sharedOptions.retry}
                        />
                        <FieldArray
                            absoluteKey={conversions.key}
                            disabled={rowsDisabled}
                            disabledReason={
                                rowsDisabled ? t(conversions.disabledHelpKey) : undefined
                            }
                            fieldComponentCreator={(index) => (
                                <HGrid columns={2} gap="space-20" key={index}>
                                    {renderRowField(conversions.from, fromInput, index)}
                                    {renderRowField(conversions.to, toInput, index)}
                                </HGrid>
                            )}
                            defaultValueCreator={() => ({
                                [conversions.from.key]: '',
                                [conversions.to.key]: '',
                            })}
                        />
                    </Fieldset>
                    <HStack justify="end" id="button-container" gap="space-16">
                        {cancelButton}
                        <Button id="submit-button" type="submit" size="small">
                            {isEdit ? t('button.save') : t('button.create')}
                        </Button>
                    </HStack>
                </VStack>
            </form>
        </FormProvider>
    );
}

export default ValueConvertingForm;
