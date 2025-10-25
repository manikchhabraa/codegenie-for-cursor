import * as vscode from 'vscode';
import express from 'express';
import cors from 'cors';
import { Server } from 'http';
import * as fs from 'fs';
import * as path from 'path';

let server: Server | null = null;
let app: express.Application | null = null;

export function activate(context: vscode.ExtensionContext) {
    console.log('CodeGenie for Cursor is now active');

    // Register URI handler for custom deeplinks
    const uriHandler = vscode.window.registerUriHandler({
        handleUri(uri: vscode.Uri) {
            handleCustomDeeplink(uri);
        }
    });

    // Start server command
    const startServerCommand = vscode.commands.registerCommand(
        'cursor-visual-editor.startServer',
        () => startServer(context)
    );

    // Stop server command
    const stopServerCommand = vscode.commands.registerCommand(
        'cursor-visual-editor.stopServer',
        stopServer
    );

    context.subscriptions.push(uriHandler, startServerCommand, stopServerCommand);

    // Auto-start server if enabled (completely non-blocking)
    const config = vscode.workspace.getConfiguration('cursorVisualEditor');
    if (config.get('autoStart')) {
        // Use setImmediate to start server after activation completes
        setImmediate(() => {
            startServer(context).then(() => {
                console.log('✅ CodeGenie server auto-started successfully');
            }).catch((error: any) => {
                console.error('Failed to auto-start server:', error);
            });
        });
    }
    
    console.log('✅ CodeGenie for Cursor activation complete');
}

function startServer(context: vscode.ExtensionContext): Promise<void> {
    return new Promise((resolve, reject) => {
        if (server) {
            vscode.window.showInformationMessage('CodeGenie server is already running');
            resolve();
            return;
        }

        const config = vscode.workspace.getConfiguration('cursorVisualEditor');
        const port = config.get('port', 9876);

        app = express();
        app.use(cors());
        app.use(express.json({ limit: '10mb' }));

        // Health check endpoint
        app.get('/health', (req, res) => {
            res.json({ status: 'ok', message: 'CodeGenie for Cursor is running' });
        });

        // Workspace detection endpoint
        app.post('/detect-workspace', async (req, res) => {
            try {
                const { url, filePath } = req.body;
                const workspace = detectWorkspaceFolder(url, filePath);
                res.json({ 
                    success: true,
                    workspace: workspace ? workspace.uri.fsPath : null,
                    name: workspace ? workspace.name : null
                });
            } catch (error: any) {
                res.status(500).json({ error: error.message });
            }
        });

        // Main endpoint to receive edit requests from Chrome extension
        app.post('/edit', async (req, res) => {
            try {
                const { elementContext, instruction, filePath, isGeneralChat, autoSubmit = true, pageUrl, screenshot } = req.body;

                if (!instruction) {
                    return res.status(400).json({ error: 'Instruction is required' });
                }

                // Detect the correct workspace folder
                const workspace = detectWorkspaceFolder(pageUrl, filePath);
                
                if (!workspace && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 1) {
                    console.warn('⚠️ Multiple workspaces open but could not detect correct one');
                }

                // Handle screenshot if provided
                let screenshotPath: string | null = null;
                if (screenshot) {
                    screenshotPath = await saveScreenshot(screenshot, workspace);
                }

                // Build context for Cursor Composer
                let fullPrompt: string;
                if (isGeneralChat) {
                    fullPrompt = buildGeneralChatPrompt(instruction, workspace, screenshotPath);
                } else {
                    const contextMessage = buildContextMessage(elementContext, filePath, workspace);
                    fullPrompt = `${contextMessage}\n\n${instruction}`;
                    
                    // Add screenshot reference if available
                    if (screenshotPath) {
                        fullPrompt += `\n\n📸 Screenshot for visual reference: ${screenshotPath}`;
                    }
                }

                // Trigger Cursor's composer without focus change
                await triggerComposer(fullPrompt, autoSubmit, workspace);

                res.json({ 
                    success: true, 
                    message: isGeneralChat ? 'Chat request sent to Cursor' : 'Edit request sent to Cursor',
                    workspace: workspace ? workspace.name : 'default',
                    screenshot: screenshotPath ? 'included' : 'none'
                });
            } catch (error: any) {
                console.error('Error processing request:', error);
                res.status(500).json({ 
                    error: 'Failed to process request', 
                    details: error.message 
                });
            }
        });

        // Start the server
        server = app.listen(port, () => {
            vscode.window.showInformationMessage(
                `CodeGenie server started on port ${port}`
            );
            console.log(`CodeGenie server listening on http://localhost:${port}`);
            resolve();
        });

        server.on('error', (error: any) => {
            if (error.code === 'EADDRINUSE') {
                vscode.window.showErrorMessage(
                    `Port ${port} is already in use. Please change the port in settings.`
                );
            } else {
                vscode.window.showErrorMessage(`Server error: ${error.message}`);
            }
            server = null;
            reject(error);
        });
    });
}

function stopServer() {
    if (server) {
        server.close(() => {
            vscode.window.showInformationMessage('CodeGenie server stopped');
            server = null;
            app = null;
        });
    } else {
        vscode.window.showInformationMessage('CodeGenie server is not running');
    }
}

function detectWorkspaceFolder(pageUrl?: string, filePath?: string): vscode.WorkspaceFolder | undefined {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    // If only one workspace, return it
    if (!workspaceFolders || workspaceFolders.length === 0) {
        return undefined;
    }
    
    if (workspaceFolders.length === 1) {
        console.log(`✅ Single workspace: ${workspaceFolders[0].name}`);
        return workspaceFolders[0];
    }
    
    console.log(`🔍 Multiple workspaces detected (${workspaceFolders.length}), finding correct one...`);
    
    // Try to match by file path
    if (filePath) {
        for (const folder of workspaceFolders) {
            if (filePath.startsWith(folder.uri.fsPath)) {
                console.log(`✅ Matched workspace by file path: ${folder.name}`);
                return folder;
            }
        }
    }
    
    // Try to match by URL (e.g., localhost:3000 might map to a specific project)
    if (pageUrl) {
        try {
            const url = new URL(pageUrl);
            const port = url.port;
            
            // Check if any workspace has package.json with matching port
            for (const folder of workspaceFolders) {
                const packageJsonPath = vscode.Uri.joinPath(folder.uri, 'package.json');
                try {
                    const doc = vscode.workspace.fs.readFile(packageJsonPath);
                    // This is async but we'll try synchronous detection first
                } catch (error) {
                    // No package.json
                }
            }
            
            // Match by workspace name containing port or url info
            const urlParts = pageUrl.toLowerCase();
            for (const folder of workspaceFolders) {
                const folderName = folder.name.toLowerCase();
                if (urlParts.includes(folderName) || folderName.includes(port)) {
                    console.log(`✅ Matched workspace by URL/name: ${folder.name}`);
                    return folder;
                }
            }
        } catch (error) {
            // Invalid URL
        }
    }
    
    // Fall back to currently active text editor's workspace
    const activeEditor = vscode.window.activeTextEditor;
    if (activeEditor) {
        const workspace = vscode.workspace.getWorkspaceFolder(activeEditor.document.uri);
        if (workspace) {
            console.log(`✅ Using workspace from active editor: ${workspace.name}`);
            return workspace;
        }
    }
    
    // Last resort: ask user or use first workspace with warning
    console.warn(`⚠️ Could not detect workspace, using first: ${workspaceFolders[0].name}`);
    vscode.window.showWarningMessage(
        `Multiple workspaces open. CodeGenie will use: ${workspaceFolders[0].name}. Please ensure this is correct!`,
        'OK'
    );
    
    return workspaceFolders[0];
}

function buildGeneralChatPrompt(instruction: string, workspace?: vscode.WorkspaceFolder, screenshotPath?: string | null): string {
    let prompt = '@Web\n\n';
    
    if (workspace) {
        prompt += `📁 **Workspace:** ${workspace.name}\n`;
        prompt += `📂 **Path:** \`${workspace.uri.fsPath}\`\n\n`;
        prompt += '**IMPORTANT:** All changes should be made to files in THIS workspace only!\n\n';
        prompt += '---\n\n';
    }
    
    prompt += '**GENERAL REQUEST FROM CODEGENIE**\n';
    prompt += '- This is a general development request\n';
    prompt += '- Apply changes to the appropriate files in the workspace\n';
    prompt += '- Create new files if needed\n';
    prompt += '- Search workspace for relevant files\n\n';
    
    if (screenshotPath) {
        prompt += `📸 **Visual Reference:** A screenshot has been saved at \`${screenshotPath}\`\n`;
        prompt += '- Please refer to the screenshot for visual context\n';
        prompt += '- The screenshot shows the current state of the UI\n\n';
    }
    
    prompt += `**User Request:**\n${instruction}`;
    
    return prompt;
}

// Save screenshot to workspace .codegenie folder
async function saveScreenshot(screenshotData: string, workspace?: vscode.WorkspaceFolder): Promise<string> {
    try {
        // Determine save location
        const workspaceFolder = workspace || vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder found');
        }
        
        // Create .codegenie directory if it doesn't exist
        const codegenieDir = path.join(workspaceFolder.uri.fsPath, '.codegenie');
        if (!fs.existsSync(codegenieDir)) {
            fs.mkdirSync(codegenieDir, { recursive: true });
        }
        
        // Generate filename with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `screenshot-${timestamp}.png`;
        const filepath = path.join(codegenieDir, filename);
        
        // Convert base64 to buffer and save
        const base64Data = screenshotData.replace(/^data:image\/png;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        fs.writeFileSync(filepath, buffer);
        
        console.log(`✅ Screenshot saved: ${filepath}`);
        
        // Return relative path from workspace root
        return `.codegenie/${filename}`;
    } catch (error: any) {
        console.error('Failed to save screenshot:', error);
        throw new Error('Failed to save screenshot: ' + error.message);
    }
}

function buildContextMessage(elementContext: any, filePath?: string, workspace?: vscode.WorkspaceFolder): string {
    if (!elementContext) {
        return '';
    }

    // Build a more action-oriented prompt for Cursor Agent mode
    let context = '🎯 **Visual Editor Request - Direct Action Required**\n\n';
    
    // Add workspace context if multiple workspaces
    if (workspace && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 1) {
        context += `📁 **Target Workspace:** ${workspace.name}\n`;
        context += `📂 **Path:** \`${workspace.uri.fsPath}\`\n`;
        context += `⚠️ **IMPORTANT:** Make changes ONLY in this workspace! (${vscode.workspace.workspaceFolders.length} workspaces are open)\n\n`;
        context += '---\n\n';
    }
    
    context += '**INSTRUCTIONS FOR CURSOR AGENT:**\n';
    context += '- Find and modify the code directly without asking for confirmation\n';
    context += '- Apply all changes immediately\n';
    if (workspace) {
        context += `- Search ONLY in workspace: ${workspace.name}\n`;
    }
    context += '- Search through HTML, CSS, React/Vue components, and stylesheets\n';
    context += '- Make the changes and confirm completion\n\n';
    
    context += '---\n\n';
    context += '**TARGET ELEMENT:**\n';
    
    if (elementContext.selector) {
        context += `- **CSS Selector:** \`${elementContext.selector}\`\n`;
    }
    
    if (elementContext.tagName) {
        context += `- **Tag:** \`${elementContext.tagName}\`\n`;
    }
    
    if (elementContext.className) {
        context += `- **Classes:** \`${elementContext.className}\`\n`;
    }
    
    if (elementContext.id) {
        context += `- **ID:** \`${elementContext.id}\`\n`;
    }
    
    if (elementContext.textContent) {
        const truncated = elementContext.textContent.substring(0, 150);
        context += `- **Content:** "${truncated}${elementContext.textContent.length > 150 ? '...' : ''}"\n`;
    }
    
    if (elementContext.componentName) {
        context += `- **Component:** \`${elementContext.componentName}\`\n`;
    }
    
    if (filePath) {
        context += `- **Source File:** \`${filePath}\` (Please edit this file directly)\n`;
    } else {
        context += `- **Source File:** (Not detected - please find the relevant file in the workspace)\n`;
    }
    
    if (elementContext.styles) {
        context += `\n**Current Styles:**\n\`\`\`css\n`;
        const styles = elementContext.styles;
        Object.keys(styles).forEach(key => {
            if (styles[key] && styles[key] !== 'none' && styles[key] !== '0px') {
                context += `${key}: ${styles[key]};\n`;
            }
        });
        context += '```\n';
    }
    
    context += '\n---\n\n';
    context += '**USER REQUEST:**\n';

    return context;
}

async function triggerComposer(prompt: string, autoSubmit: boolean = true, workspace?: vscode.WorkspaceFolder) {
    try {
        // Open a file in the correct workspace to set context
        if (workspace && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 1) {
            try {
                // Try to open a file from the target workspace to set context
                const files = await vscode.workspace.findFiles(
                    new vscode.RelativePattern(workspace, '**/*.{js,jsx,ts,tsx,html,css,vue}'),
                    '**/node_modules/**',
                    1
                );
                
                if (files.length > 0) {
                    const doc = await vscode.workspace.openTextDocument(files[0]);
                    await vscode.window.showTextDocument(doc, { 
                        preview: true,
                        preserveFocus: true,
                        viewColumn: vscode.ViewColumn.One
                    });
                    console.log(`✅ Opened file from workspace "${workspace.name}" to set context`);
                }
            } catch (error) {
                console.warn('Could not open file from workspace:', error);
            }
        }
        
        // Enhanced prompt for Agent mode
        const agentPrompt = `@Web ${prompt}\n\n` +
            '**AGENT MODE: AUTO-APPLY CHANGES**\n' +
            '- Find the exact element using the CSS selector provided above\n' +
            '- Make the requested changes directly to the file\n' +
            '- If changing styles: update CSS or inline styles\n' +
            '- If changing structure: update HTML/JSX directly\n' +
            '- Apply changes immediately without asking for confirmation\n' +
            '- Search workspace for: *.html, *.css, *.jsx, *.tsx, *.vue, *.js\n';
        
        console.log(`🎯 Using Cursor internal API: composer.createNew${workspace ? ` (workspace: ${workspace.name})` : ''}`);
        
        // THE KEY: Use Cursor's internal composer.createNew command
        // This was discovered by inspecting Cursor's source code
        try {
            const result = await vscode.commands.executeCommand('composer.createNew', {
                partialState: {
                    text: agentPrompt,
                    richText: agentPrompt,
                    autoContext: true
                },
                openInNewTab: false,
                autoSubmit: autoSubmit  // Auto-submit without user interaction!
            });
            
            const workspaceMsg = workspace ? ` in "${workspace.name}"` : '';
            console.log(`✅ Composer created with auto-submit${workspaceMsg}!`);
            vscode.window.showInformationMessage(
                `🤖 Cursor Composer is processing your request${workspaceMsg}!`,
                'View Prompt'
            ).then(action => {
                if (action === 'View Prompt') {
                    vscode.workspace.openTextDocument({
                        content: agentPrompt,
                        language: 'markdown'
                    }).then(doc => {
                        vscode.window.showTextDocument(doc, { preview: true, viewColumn: vscode.ViewColumn.Beside });
                    });
                }
            });
            return; // Success!
        } catch (error) {
            console.log('⚠️ composer.createNew failed, trying fallback:', error);
        }
        
        // Fallback: Try composer.createNewWithPrevContext
        try {
            const result = await vscode.commands.executeCommand('composer.createNewWithPrevContext', {
                partialState: {
                    text: agentPrompt,
                    richText: agentPrompt
                },
                autoSubmit: autoSubmit
            });
            
            console.log('✅ Composer created with createNewWithPrevContext!');
            vscode.window.showInformationMessage('🤖 Cursor Composer is processing your request!');
            return;
        } catch (error) {
            console.log('⚠️ createNewWithPrevContext failed:', error);
        }
        
        // Final fallback: Use clipboard + paste method
        console.log('⚠️ Using fallback clipboard method');
        await vscode.env.clipboard.writeText(agentPrompt);
        
        try {
            await vscode.commands.executeCommand('aichat.newchataction');
        } catch {
            await vscode.commands.executeCommand('workbench.action.chat.open');
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        await vscode.commands.executeCommand('editor.action.clipboardPasteAction');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Try to submit
        try {
            await vscode.commands.executeCommand('type', { text: '\n' });
            vscode.window.showInformationMessage('✅ Prompt pasted and submitted!');
        } catch {
            vscode.window.showWarningMessage('⚠️ Prompt pasted. Press Enter to submit.');
        }
        
    } catch (error: any) {
        console.error('Error in triggerComposer:', error);
        vscode.window.showErrorMessage(`Failed to trigger Cursor: ${error.message}`);
    }
}

function handleCustomDeeplink(uri: vscode.Uri) {
    try {
        // Handle custom deeplinks like cursor://local.cursor-visual-editor?data=...
        console.log('Custom deeplink received:', uri.toString());
        
        const query = new URLSearchParams(uri.query);
        const data = query.get('data');
        
        if (data) {
            const parsed = JSON.parse(decodeURIComponent(data));
            const { instruction, elementContext, filePath, autoSubmit } = parsed;
            
            const contextMessage = buildContextMessage(elementContext, filePath);
            const fullPrompt = `${contextMessage}\n\n${instruction}`;
            
            triggerComposer(fullPrompt, autoSubmit);
        }
    } catch (error) {
        console.error('Error handling custom deeplink:', error);
        vscode.window.showErrorMessage('Failed to process deeplink');
    }
}

export function deactivate() {
    stopServer();
}