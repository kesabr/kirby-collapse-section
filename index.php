<?php

use Kirby\Form\Form;

Kirby::plugin('my/collapse', [
    'sections' => [
        'collapse' => [
            'props' => [
                'label' => function (string $label = 'Section') {
                    return $label;
                },
                'collapsed' => function (bool $collapsed = false) {
                    return $collapsed;
                },
                'fields' => function (array $fields = []) {
                    return $fields;
                },
            ],
            'computed' => [
                // Must be defined before 'fields' so $this->fields still holds
                // the raw prop array when Form is constructed.
                'form' => function () {
                    return new Form(
                        fields: $this->fields,
                        model: $this->model,
                        language: 'current'
                    );
                },
                'fields' => function () {
                    return $this->form->fields()->toProps();
                },
            ],
            'toArray' => function () {
                return [
                    'label'     => $this->label,
                    'collapsed' => $this->collapsed,
                    'fields'    => $this->fields,
                ];
            },
        ],
    ],
]);
