const vscode = require('vscode');

function activate(context) {
    console.log('Chef extension is active!');

    const provider = vscode.languages.registerCompletionItemProvider(
        'chef',
        {
            provideCompletionItems(document, position) {
                const suggestions = [];

                // Get all text up to the current cursor
                const textUpToCursor = document.getText(new vscode.Range(0, 0, position.line, position.character));

                // Determine section
                const sectionMatch = textUpToCursor.match(/^(Ingredients|Method|Serves)/m);
                const currentSection = sectionMatch ? sectionMatch[1] : null;

                // List of instruction keywords
                const instructions = [
                    { label: 'Put', snippet: 'Put ${1:ingredient} into ${2:bowl}' },
                    { label: 'Mix', snippet: 'Mix ${1:ingredient} into ${2:bowl}' },
                    { label: 'Bake', snippet: 'Bake ${1:duration} at ${2:temperature}' },
                    { label: 'Liquefy', snippet: 'Liquefy ${1:ingredient} with ${2:tool}' },
                    { label: 'Pour', snippet: 'Pour ${1:liquid} into ${2:container}' },
                ];

                // Parse Ingredients section
                let declaredIngredients = [];
                const ingredientsMatch = textUpToCursor.match(/Ingredients\s*((.|\n)*?)(?=(Method|Serves|$))/);
                if (ingredientsMatch) {
                    const ingredientLines = ingredientsMatch[1].split('\n');
                    declaredIngredients = ingredientLines
                        .map(line => line.match(/\b([a-zA-Z][a-zA-Z\s]*)\b/)) // simple ingredient name regex
                        .filter(Boolean)
                        .map(m => m[1].trim());
                }

                // Context-aware suggestions
                if (currentSection === 'Method') {
                    // Suggest instructions
                    instructions.forEach(inst => {
                        const item = new vscode.CompletionItem(inst.label, vscode.CompletionItemKind.Keyword);
                        item.insertText = new vscode.SnippetString(inst.snippet);
                        item.detail = 'Chef instruction';
                        suggestions.push(item);
                    });

                    // Suggest declared ingredients
                    declaredIngredients.forEach(ing => {
                        const item = new vscode.CompletionItem(ing, vscode.CompletionItemKind.Variable);
                        item.detail = 'Ingredient';
                        suggestions.push(item);
                    });
                } else if (currentSection === 'Ingredients') {
                    // Optionally suggest units
                    const units = ['g', 'ml', 'cup', 'cups', 'tablespoon', 'teaspoon'];
                    units.forEach(unit => {
                        const item = new vscode.CompletionItem(unit, vscode.CompletionItemKind.Keyword);
                        suggestions.push(item);
                    });
                } else if (currentSection === 'Serves') {
                    // Optional: suggest numbers
                    const numbers = ['1', '2', '4', '6', '8'];
                    numbers.forEach(n => {
                        const item = new vscode.CompletionItem(n, vscode.CompletionItemKind.Constant);
                        suggestions.push(item);
                    });
                } else {
                    // Top-level suggestions
                    ['Ingredients', 'Method', 'Serves'].forEach(keyword => {
                        const item = new vscode.CompletionItem(keyword, vscode.CompletionItemKind.Keyword);
                        suggestions.push(item);
                    });
                }

                return suggestions;
            }
        },
        '' // trigger anywhere
    );

    context.subscriptions.push(provider);
}

function deactivate() {}

module.exports = { activate, deactivate };
