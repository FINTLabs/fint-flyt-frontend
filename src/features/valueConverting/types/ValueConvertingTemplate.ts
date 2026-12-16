import { ISelectableValueTemplate } from '../../configuration/types/FormTemplate';
import { ISelectable } from './Selectable';

export type ValueConvertingSelectionKey =
    'fromApplicationId' | 'fromTypeId' | 'toApplicationId' | 'toTypeId';

export interface ValueConvertingOptionSource {
    type: 'AUTHORIZED_SOURCE_APPLICATIONS';
    availableOnly: boolean;
    retainCurrentOnEdit: boolean;
    useIdWhenCurrentNotFound: boolean;
}

export interface ValueConvertingSelectField {
    key: ValueConvertingSelectionKey;
    labelKey: string;
    required: boolean;
    emptyOptionLabelKey?: string;
    selectables?: ISelectable[];
    optionSource?: ValueConvertingOptionSource;
}

interface ApplicationAndType {
    labelKey: string;
    helpKey: string;
    application: ValueConvertingSelectField;
    type: ValueConvertingSelectField;
}

type ConversionInput = { type: 'TEXTAREA' } | { type: 'SEARCH_SELECT'; optionsUrl: string };

export interface ValueConvertingRowField<Key extends 'from' | 'to' = 'from' | 'to'> {
    key: Key;
    labelKey: string;
    required: boolean;
    input: ConversionInput;
    inputOverride?: {
        field: ValueConvertingSelectionKey;
        value: string;
        input: ConversionInput;
    };
}

export interface ArchiveTargetType extends ISelectable {
    archiveFieldKey: string;
    selection: ISelectableValueTemplate;
}

export interface ValueConvertingTemplate {
    targetTypes?: ArchiveTargetType[];
    translationKeyPrefix: string;
    name: {
        key: 'displayName';
        labelKey: string;
        required: boolean;
        unique: boolean;
        allowUnchangedOnEdit: boolean;
    };
    from: ApplicationAndType;
    to: ApplicationAndType;
    conversions: {
        key: 'convertingArray';
        payloadKey: 'convertingMap';
        labelKey: string;
        helpKey: string;
        disabledHelpKey: string;
        enableRowChangesWhenAllSet: ValueConvertingSelectionKey[];
        minItems: number;
        from: ValueConvertingRowField<'from'>;
        to: ValueConvertingRowField<'to'>;
    };
}
