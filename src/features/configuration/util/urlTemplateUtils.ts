import { ValueType as ConfigurationValueType } from '../types/Configuration';
import { IReferenceTemplate } from '../types/FormTemplate';
import { ISelectable } from '../types/Selectable';
import { hasInstanceMetadataReference, instanceMetadataReferencePattern } from './valueFieldUtils';

export type ResolvedSelectableInputType =
    'SELECT' | 'URL_TEMPLATE' | 'DYNAMIC' | 'VALUE_CONVERTING';

export function buildFullUrl(
    urlTemplate: string,
    identifierType: string | undefined,
    identifierValue: string
): string {
    return urlTemplate
        .replaceAll('{identifierType}', identifierType ?? '')
        .replaceAll('{identifierValue}', () => identifierValue);
}

function removeHostFromUrl(url: string): string {
    return url.replace(/^https?:\/\/[^/]+/, '');
}

function templatePathToRegex(templatePath: string): string {
    const metadata = instanceMetadataReferencePattern.source;
    const identifierValue = `(?:${metadata}|(?!${metadata})[^/\\r\\n])+`;
    return templatePath
        .replaceAll('{identifierType}', '<<<TYPE>>>')
        .replaceAll('{identifierValue}', '<<<VALUE>>>')
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        .replaceAll('<<<TYPE>>>', '([^/]+)')
        .replaceAll('<<<VALUE>>>', () => `(${identifierValue})`);
}

export function extractIdentifiersFromValue(
    selectedValue: string,
    urlTemplate: string
): { identifierType: string; identifierValue: string } | null {
    const templatePath = removeHostFromUrl(urlTemplate);
    const selectedPath = removeHostFromUrl(selectedValue);
    const pathPattern = templatePathToRegex(templatePath);

    // Allow extra leading segments for selectables, but require the full template path.
    const match = templatePath.includes('{identifierType}')
        ? selectedPath.match(new RegExp(`${pathPattern}$`))
        : selectedPath.match(new RegExp(`^${pathPattern}$`));
    return match ? { identifierType: match[1], identifierValue: match[2] } : null;
}

function isAllowedIdentifierType(
    identifierType: string,
    identifierTypes: string[] | undefined
): boolean {
    return Boolean(identifierTypes?.length && identifierTypes.includes(identifierType));
}

/** Seed UrlTemplateBuilder fields from a selected value, or fall back to the first identifier type. */
export function getInitialIdentifiers(
    selectedValue: string | null | undefined,
    referenceTemplate?: IReferenceTemplate | null
): { identifierType: string | undefined; identifierValue: string } {
    const fallbackType = referenceTemplate?.identifierTypes?.[0];
    if (selectedValue && referenceTemplate?.urlTemplate) {
        const parsed = extractIdentifiersFromValue(selectedValue, referenceTemplate.urlTemplate);
        if (
            parsed &&
            isAllowedIdentifierType(parsed.identifierType, referenceTemplate.identifierTypes)
        ) {
            return parsed;
        }
    }
    return { identifierType: fallbackType, identifierValue: '' };
}

export function matchesReferenceTemplate(
    mappingString: string,
    referenceTemplate?: IReferenceTemplate | null
): boolean {
    if (!referenceTemplate?.urlTemplate) {
        return false;
    }
    const parsed = extractIdentifiersFromValue(mappingString, referenceTemplate.urlTemplate);
    return Boolean(
        parsed?.identifierType &&
        parsed?.identifierValue &&
        isAllowedIdentifierType(parsed.identifierType, referenceTemplate.identifierTypes)
    );
}

/**
 * Static references share the STRING type with selectables, and references with
 * metadata share DYNAMIC_STRING with custom values.
 */
export function resolveSelectableInputType(
    configurationType: ConfigurationValueType | undefined,
    mappingString: string | null | undefined,
    selectables: ISelectable[],
    referenceTemplate?: IReferenceTemplate | null
): ResolvedSelectableInputType {
    if (configurationType === ConfigurationValueType.VALUE_CONVERTING) {
        return 'VALUE_CONVERTING';
    }
    if (configurationType === ConfigurationValueType.DYNAMIC_STRING) {
        const { identifierValue } = getInitialIdentifiers(mappingString, referenceTemplate);
        return hasInstanceMetadataReference(identifierValue) ? 'URL_TEMPLATE' : 'DYNAMIC';
    }

    if (
        configurationType === ConfigurationValueType.STRING ||
        configurationType === ConfigurationValueType.URL_TEMPLATE ||
        configurationType === undefined
    ) {
        if (mappingString && selectables.some((selectable) => selectable.value === mappingString)) {
            return 'SELECT';
        }
        if (mappingString && matchesReferenceTemplate(mappingString, referenceTemplate)) {
            return 'URL_TEMPLATE';
        }
        if (mappingString) {
            return 'DYNAMIC';
        }
        return 'SELECT';
    }

    throw new Error('Invalid configurationValueType');
}

export function buildUrlPreview(
    urlTemplate: string | undefined,
    identifierType: string | undefined,
    identifierValue: string
): string {
    if (!urlTemplate) {
        return '';
    }

    return buildFullUrl(removeHostFromUrl(urlTemplate), identifierType, identifierValue);
}
