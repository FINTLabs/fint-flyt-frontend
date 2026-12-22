import { VStack } from '@navikt/ds-react';
import * as React from 'react';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { ControllerFieldState, Noop } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import formStyles from '../../../../../../shared/components/inputs/formStyles.module.css';
import SearchField from '../../../../../../shared/components/inputs/SearchField';
import { IReferenceTemplate } from '../../../../types/FormTemplate';
import { ValueType as MetadataValueType } from '../../../../types/Metadata/IntegrationMetadata';
import { ISelectable } from '../../../../types/Selectable';
import { matchesReferenceTemplate } from '../../../../util/urlTemplateUtils';
import DynamicChipComponent from '../string/DynamicChipComponent';
import UrlTemplateBuilder from './urlTemplateBuilder/UrlTemplateBuilder';

interface Props {
    displayName: string;
    description?: string;
    selectables: ISelectable[];
    disabled?: boolean;
    initialType: Type;
    onChange: (value: string | null, type: Type) => void;
    onBlur?: Noop;
    name: string;
    value: string | null;
    fieldState: ControllerFieldState | undefined;
    referenceTemplate?: IReferenceTemplate | null;
}

export enum Type {
    SELECT = 'SELECT',
    URL_TEMPLATE = 'URL_TEMPLATE',
    DYNAMIC = 'DYNAMIC',
    VALUE_CONVERTING = 'VALUE_CONVERTING',
}

const metadataTypes = [
    MetadataValueType.STRING,
    MetadataValueType.INTEGER,
    MetadataValueType.EMAIL,
    MetadataValueType.DATE,
    MetadataValueType.PHONE,
];
const valueConvertingMetadataTypes = [...metadataTypes, MetadataValueType.VALUE_CONVERTING];

const DynamicStringOrSearchSelectValueComponent: React.FunctionComponent<Props> = forwardRef<
    HTMLDivElement,
    Props
>((props, ref) => {
    const [selectValue, setSelectValue] = useState<string | null>(null);
    const [dynamicValue, setDynamicValue] = useState<string>('');
    const { t } = useTranslation('translations', { keyPrefix: 'pages.configuration' });
    const hasReferenceTemplate = Boolean(props.referenceTemplate);
    const userHasChangedType = useRef(false);

    useEffect(() => {
        if (userHasChangedType.current) {
            return;
        }
        if (props.initialType === undefined || props.initialType === Type.SELECT) {
            setSelectValue(props.value);
        } else if (props.initialType === Type.DYNAMIC) {
            setSelectValue('$dynamic');
            if (props.value) {
                setDynamicValue(props.value);
            }
        } else if (props.initialType === Type.VALUE_CONVERTING) {
            setSelectValue('$valueConverting');
            if (props.value) {
                setDynamicValue(props.value);
            }
        } else if (props.initialType === Type.URL_TEMPLATE && hasReferenceTemplate) {
            setSelectValue('$urlTemplate');
        }
    }, [props.initialType, props.value, hasReferenceTemplate]);

    return (
        <VStack ref={ref} gap="space-4" className={formStyles.inputFullWidth}>
            <SearchField
                displayName={props.displayName}
                description={props.description}
                selectables={[
                    {
                        displayName: `- ${t('label.resetValue')} -`,
                        value: '',
                    },
                    {
                        displayName: t('label.customValue'),
                        value: '$dynamic',
                    },
                    {
                        displayName: t('label.valueConverting'),
                        value: '$valueConverting',
                    },
                    ...(hasReferenceTemplate
                        ? [
                              {
                                  displayName: t('label.urlTemplate'),
                                  value: '$urlTemplate',
                              },
                          ]
                        : []),
                    ...props.selectables,
                ]}
                disabled={props.disabled}
                fullWidth
                onChange={(value: string | null) => {
                    userHasChangedType.current = true;
                    setSelectValue(value);
                    if (value === '$dynamic') {
                        setDynamicValue('');
                        props.onChange('', Type.DYNAMIC);
                    } else if (value === '$urlTemplate' && hasReferenceTemplate) {
                        props.onChange('', Type.URL_TEMPLATE);
                    } else if (value === '$valueConverting') {
                        setDynamicValue('');
                        props.onChange('', Type.VALUE_CONVERTING);
                    } else {
                        props.onChange(value, Type.SELECT);
                    }
                }}
                onBlur={props.onBlur}
                value={selectValue}
                name={props.name}
            />
            {(selectValue === '$dynamic' || selectValue === '$valueConverting') && (
                <DynamicChipComponent
                    fieldState={props.fieldState}
                    accept={
                        selectValue === '$dynamic' ? metadataTypes : valueConvertingMetadataTypes
                    }
                    disabled={props.disabled}
                    onChange={(value: string) => {
                        setDynamicValue(value);
                        props.onChange(
                            value,
                            selectValue === '$dynamic' ? Type.DYNAMIC : Type.VALUE_CONVERTING
                        );
                    }}
                    value={dynamicValue}
                    name={props.name}
                />
            )}
            {hasReferenceTemplate && selectValue === '$urlTemplate' && (
                <UrlTemplateBuilder
                    fieldState={props.fieldState}
                    disabled={props.disabled}
                    name={props.name}
                    referenceTemplate={props.referenceTemplate}
                    selectedValue={props.value}
                    identifierMetadataTypes={metadataTypes}
                    onChange={(value) => {
                        userHasChangedType.current = true;
                        props.onChange(value, Type.URL_TEMPLATE);
                    }}
                    onBlur={props.onBlur}
                />
            )}
            {hasReferenceTemplate &&
                selectValue &&
                selectValue !== '$urlTemplate' &&
                selectValue !== '$dynamic' &&
                selectValue !== '$valueConverting' &&
                matchesReferenceTemplate(selectValue, props.referenceTemplate) && (
                    <UrlTemplateBuilder
                        key={selectValue}
                        fieldState={props.fieldState}
                        disabled={true}
                        name={props.name}
                        referenceTemplate={props.referenceTemplate}
                        selectedValue={selectValue}
                    />
                )}
        </VStack>
    );
});

DynamicStringOrSearchSelectValueComponent.displayName = 'DynamicStringOrSearchSelectValueComponent';
export default DynamicStringOrSearchSelectValueComponent;
