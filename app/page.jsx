"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { lexicalAnalyzer } from "@/lib/lexer"
import { Parser } from "@/lib/parser"
import { ParseTreeVisualizer } from "@/components/parse-tree-visualizer"
import { SymbolTableView } from "@/components/symbol-table-view"
import { TokensView } from "@/components/tokens-view"
import { Play, Code2, Table, GitBranch, Sparkles, Plus, X } from "lucide-react"

export default function LexicalAnalyzerPage() {
  const [input, setInput] = useState("")
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const [customTestCases, setCustomTestCases] = useState([])
  const [newTestLabel, setNewTestLabel] = useState("")
  const [newTestValue, setNewTestValue] = useState("")
  const [showAddTest, setShowAddTest] = useState(false)

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    await new Promise((resolve) => setTimeout(resolve, 300))

    try {
      setError(null)

      const { tokens, symbolTable } = lexicalAnalyzer(input)
      const parser = new Parser(tokens)
      const parseResult = parser.parse()

      setResult({
        input,
        tokens,
        symbolTable,
        parseTree: parseResult.parseTree,
        accepted: parseResult.accepted,
        errorMessage: parseResult.errorMessage,
      })
    } catch (err) {
      setError(err.message)
      setResult(null)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const testCases = [
    { label: "Valid: 3+4*5", value: "3+4*5" },
    { label: "Valid: (a+b)*c", value: "(a+b)*c" },
    { label: "Valid: x+y+z", value: "x+y+z" },
    { label: "Invalid: 3++4", value: "3++4" },
    { label: "Invalid: (a+b", value: "(a+b" },
  ]

  const handleAddTestCase = () => {
    if (newTestValue.trim()) {
      const label = newTestLabel.trim() || newTestValue
      setCustomTestCases([...customTestCases, { label, value: newTestValue, custom: true }])
      setNewTestLabel("")
      setNewTestValue("")
      setShowAddTest(false)
    }
  }

  const handleRemoveTestCase = (index) => {
    setCustomTestCases(customTestCases.filter((_, i) => i !== index))
  }

  const allTestCases = [...testCases, ...customTestCases]

  return (
    <div className="min-h-screen bg-background relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-success/5 pointer-events-none" />

      <div className="relative z-10 p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-4 animate-fade-in">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Sparkles className="w-8 h-8 text-primary" />
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Lexical Analyzer & Parser</h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
              Tokenize and parse arithmetic expressions using top-down parsing
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground font-mono">
              <span className="px-3 py-1 bg-secondary rounded-full">E → TE´</span>
              <span className="px-3 py-1 bg-secondary rounded-full">E´→ +TE´|ε</span>
              <span className="px-3 py-1 bg-secondary rounded-full">T → FT´</span>
              <span className="px-3 py-1 bg-secondary rounded-full">T´→ *FT´|ε</span>
              <span className="px-3 py-1 bg-secondary rounded-full">F → (E)|id</span>
            </div>
          </div>

          <Card className="border-border/50 shadow-2xl backdrop-blur-sm bg-card/95 animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Code2 className="w-6 h-6 text-primary" />
                Input Expression
              </CardTitle>
              <CardDescription className="text-base">
                Enter an arithmetic expression to analyze its lexical structure and parse tree
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter expression... (e.g., 3+4*5, (a+b)*c)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !isAnalyzing && handleAnalyze()}
                  className="flex-1 h-12 text-lg font-mono bg-secondary/50 border-border/50 focus:border-primary transition-all"
                  disabled={isAnalyzing}
                />
                <Button
                  onClick={handleAnalyze}
                  disabled={!input.trim() || isAnalyzing}
                  className="h-12 px-6 bg-primary hover:bg-primary/90 transition-all hover:scale-105"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Analyze
                    </>
                  )}
                </Button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground font-semibold">Test Cases:</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddTest(!showAddTest)}
                    className="h-8 text-xs hover:bg-primary/10 hover:border-primary/50 transition-all"
                    disabled={isAnalyzing}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Custom
                  </Button>
                </div>

                {showAddTest && (
                  <div className="p-4 bg-secondary/30 rounded-lg border border-border/50 space-y-3 animate-scale-in">
                    <div className="space-y-2">
                      <Input
                        placeholder="Label (optional, e.g., 'My Test 1')"
                        value={newTestLabel}
                        onChange={(e) => setNewTestLabel(e.target.value)}
                        className="h-9 text-sm bg-background/50"
                      />
                      <Input
                        placeholder="Expression (e.g., 'a+b*c')"
                        value={newTestValue}
                        onChange={(e) => setNewTestValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddTestCase()}
                        className="h-9 text-sm font-mono bg-background/50"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={handleAddTestCase}
                        disabled={!newTestValue.trim()}
                        className="flex-1 h-8 bg-primary hover:bg-primary/90"
                      >
                        Add Test Case
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setShowAddTest(false)
                          setNewTestLabel("")
                          setNewTestValue("")
                        }}
                        className="h-8"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {allTestCases.map((test, idx) => (
                    <div key={idx} className="relative group">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setInput(test.value)}
                        className={`font-mono hover:bg-primary/10 hover:border-primary/50 transition-all ${
                          test.custom ? "pr-8" : ""
                        }`}
                        disabled={isAnalyzing}
                      >
                        {test.label}
                      </Button>
                      {test.custom && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveTestCase(idx - testCases.length)
                          }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                          disabled={isAnalyzing}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="animate-scale-in border-destructive/50 bg-destructive/10">
                  <AlertDescription className="font-semibold">{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {result && (
            <Card className="border-border/50 shadow-2xl backdrop-blur-sm bg-card/95 animate-slide-up">
              <CardHeader>
                <CardTitle className="text-2xl">Analysis Results</CardTitle>
                <CardDescription className="text-base">
                  Input: <span className="font-mono font-semibold text-foreground">{result.input}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert
                  variant={result.accepted ? "default" : "destructive"}
                  className={`mb-6 animate-scale-in border-2 ${
                    result.accepted ? "bg-success/10 border-success/50" : "bg-destructive/10 border-destructive/50"
                  }`}
                >
                  <AlertDescription className="font-semibold text-lg flex items-center gap-2">
                    {result.accepted ? (
                      <>
                        <span className="text-2xl">✓</span>
                        <span className="text-success">String ACCEPTED by the grammar</span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl">✗</span>
                        <span>String REJECTED: {result.errorMessage}</span>
                      </>
                    )}
                  </AlertDescription>
                </Alert>

                <Tabs defaultValue="tokens" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 h-12 bg-secondary/50">
                    <TabsTrigger
                      value="tokens"
                      className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      <Code2 className="w-4 h-4" />
                      Tokens
                    </TabsTrigger>
                    <TabsTrigger
                      value="symbol-table"
                      className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      <Table className="w-4 h-4" />
                      Symbol Table
                    </TabsTrigger>
                    <TabsTrigger
                      value="parse-tree"
                      className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      <GitBranch className="w-4 h-4" />
                      Parse Tree
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="tokens" className="mt-6">
                    <TokensView tokens={result.tokens} />
                  </TabsContent>

                  <TabsContent value="symbol-table" className="mt-6">
                    <SymbolTableView symbolTable={result.symbolTable} />
                  </TabsContent>

                  <TabsContent value="parse-tree" className="mt-6">
                    <ParseTreeVisualizer parseTree={result.parseTree} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
