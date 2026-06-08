<?php

namespace Modules\CloudPlanner\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates the (intentionally flexible) estimate payload. Individual numeric
 * fields live under `fields` and are coerced safely by PlannerInput, so here
 * we assert the envelope shape and — importantly — bound the collections.
 *
 * The projection cost scales with months x components x databases, so without
 * caps a single request with thousands of components and a long horizon could
 * pin a CPU core. The limits below turn that into a clean 422 instead.
 */
class EstimateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fields' => ['sometimes', 'array', 'max:200'],
            'components' => ['sometimes', 'array', 'max:50'],
            'components.*.type' => ['sometimes', 'string', 'max:40'],
            'components.*.proc' => ['sometimes', 'numeric'],
            'databases' => ['sometimes', 'array', 'max:25'],
            'databases.*.engine' => ['sometimes', 'string', 'max:40'],
            'databases.*.size' => ['sometimes', 'numeric'],
            'flags' => ['sometimes', 'array', 'max:100'],
            'ai' => ['sometimes', 'array', 'max:100'],
            'compliance' => ['sometimes', 'array', 'max:100'],
            'environments' => ['sometimes', 'array', 'max:20'],
            'scenario' => ['sometimes', 'numeric', 'min:0', 'max:10'],
            'autoConc' => ['sometimes', 'boolean'],
            'horizon_months' => ['sometimes', 'integer', 'min:1', 'max:240'],
        ];
    }
}
